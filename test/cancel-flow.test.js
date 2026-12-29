// License notice: Author-owned code from v0.4.0 is MITNC-1.1 (see LICENSE); prior contributions co-authored by Clever530 (3d9100a / 7d23309) remain Apache-2.0 (see LICENSE-APACHE-2.0 & NOTICE) with subsequent modifications noted per Apache-2.0 §4(b).
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

/**
 * 端到端合成验证“中断复盘”：
 * 1. 进行中 POST /melete/cancel 掐断模型调用、标记 cancelled、不落盘半成品、允许重新开始；
 * 2. 模型忽略 signal 并在取消/重启后返回迟到回复，不污染状态也不落盘；
 * 3. 取消与 saveReview 同时发生时，清理竞态落盘文件并保持 cancelled。
 */

const waitFor = async (fn, ms = 8000) => {
  const deadline = Date.now() + ms
  while (Date.now() < deadline) {
    const value = await fn()
    if (value) return value
    await new Promise(resolve => setTimeout(resolve, 25))
  }
  throw new Error('condition timeout')
}

async function setupDshHarness() {
  const home = await mkdtemp(join(tmpdir(), 'melete-cancel-'))
  const previous = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME, DSH_HOME: process.env.DSH_HOME }
  process.env.USERPROFILE = home
  process.env.HOME = home
  process.env.DSH_HOME = join(home, '.dsh')

  const sessionDir = join(process.env.DSH_HOME, 'sessions', 'proj-smoke', '1234abcd')
  await mkdir(sessionDir, { recursive: true })
  const now = Date.now() - 10_000
  const lines = [
    { type: 'session', version: 4, id: '1234abcd', createdAt: now, cwd: join(home, 'proj-smoke') },
    { seq: 1, type: 'user/message', time: now, data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '今天我们一起把复盘插件的中断功能做完了，过程比预期顺利。' }] } },
    { seq: 2, type: 'assistant/message', time: now + 1000, data: { message: { role: 'assistant', model: 'smoke-model', content: [{ type: 'text', text: '是的，这次协作从设计到验证都很顺畅，你主导节奏，我负责落地。' }] } } },
    { seq: 3, type: 'user/message', time: now + 2000, data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '接下来把失败诊断也补齐，让用户一眼看懂哪一步卡住了。' }] } },
  ]
  await writeFile(join(sessionDir, 'session.jsonl'), lines.map(line => JSON.stringify(line)).join('\n'), 'utf8')

  const cleanup = async () => {
    process.env.USERPROFILE = previous.USERPROFILE
    process.env.HOME = previous.HOME
    process.env.DSH_HOME = previous.DSH_HOME
    await rm(home, { recursive: true, force: true })
  }
  return { home, cleanup }
}

function makeCaller(handler) {
  const makeRes = () => {
    const res = { statusCode: 0, headers: {}, body: '', headersSent: false }
    res.setHeader = (key, value) => { res.headers[String(key).toLowerCase()] = value }
    res.writeHead = (code, headers) => { res.statusCode = code; Object.assign(res.headers, headers || {}); res.headersSent = true }
    res.end = chunk => { res.body = chunk ? chunk.toString() : ''; res.headersSent = true }
    return res
  }
  return async (method, path, body) => {
    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body))
    const req = { method, url: path, headers: {}, [Symbol.asyncIterator]: async function* () { if (payload) yield payload } }
    const res = makeRes()
    await handler(req, res, { principal: { kind: "owner" } })
    return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null }
  }
}

const VALID_DOMAIN_JSON = JSON.stringify({
  cards: [{
    dimension: 'H1.1',
    eventTitle: '主动推进任务节奏',
    title: '高自主的节奏掌舵者',
    body: '你先定了目标再一起落地。',
    mechanism: '目标先行的协作方式',
    judgment: '节奏清晰',
    counterHypothesis: '也可能只是任务本身简单',
    evidence: [{ id: 'E01', hint: '中断功能' }, { id: 'E03', hint: '失败诊断' }],
  }],
  question: '下次如何复现这种节奏？',
  advice: '继续保持先对齐目标。',
})
const VALID_SUMMARY_JSON = JSON.stringify({
  title: '一次顺畅的协作',
  summary: '这次合作节奏清晰、分工明确。',
  shareCoverNote: '把想法一步步落成代码的过程很踏实。',
  question: '下次最想保留哪一步？',
})

test('POST /cancel aborts a running review, ignores late replies, cleans up save races, and allows restart', async () => {
  const { cleanup } = await setupDshHarness()
  try {
    let mode = 'abortable'
    let streamStarted = 0
    let abortObserved = 0
    let releaseLate = null
    let saveGate = null
    let saveEntered = null
    const store = await import('../src/store.js')

    const llm = {
      listModels: async () => [{ provider: 'smoke-provider', model: 'smoke-model', label: 'smoke-provider/smoke-model' }],
      prepareCall: async (config, signal) => {
        if (mode === 'abortable' && signal?.aborted) throw signal.reason ?? Object.assign(new Error('aborted'), { name: 'AbortError' })
        return {
          config: { provider: config.provider, model: config.model, maxTokens: config.maxTokens },
          stream: async function* (options) {
            streamStarted++
            if (mode === 'abortable') {
              await new Promise(resolve => {
                if (options.signal?.aborted) return resolve()
                options.signal?.addEventListener('abort', () => resolve(), { once: true })
              })
              abortObserved++
              throw Object.assign(new Error('This operation was aborted'), { name: 'AbortError' })
            }
            if (mode === 'late-reply') {
              // 模拟忽略 signal 的迟到模型回复
              await new Promise(resolve => { releaseLate = resolve })
              const isSummary = options.system?.includes('shareCoverNote')
              yield { type: 'text-delta', text: isSummary ? VALID_SUMMARY_JSON : VALID_DOMAIN_JSON }
              yield { type: 'finish', reason: { kind: 'stop' } }
              return
            }
            const isSummary = options.system?.includes('shareCoverNote')
            yield { type: 'text-delta', text: isSummary ? VALID_SUMMARY_JSON : VALID_DOMAIN_JSON }
            yield { type: 'finish', reason: { kind: 'stop' } }
          },
        }
      },
    }

    let handler = null
    const ctx = {
      effect: fn => fn(),
      webServer: { register: config => { handler = config.handler } },
      get: key => {
        if (key === 'llm') return llm
        if (key === 'connection') return { requestRejection: () => null }
        if (key === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'smoke-provider', model: 'smoke-model' }) }
        if (key === 'meleteSaveReview' && saveGate) {
          return async (review, md) => {
            await store.saveReview(review, md)
            saveEntered?.()
            await saveGate
          }
        }
        return null
      },
    }

    const host = await import('../src/host.js')
    host.default.apply(ctx)
    assert.ok(handler, '/melete 路由应当已注册')
    const call = makeCaller(handler)
    const jobOf = async () => (await call('GET', '/melete/job')).body

    // 1. 进行中中断 → 掐断 signal、标记 cancelled、不留半成品、再次取消返回 409
    const started = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(started.status, 202)
    await waitFor(() => streamStarted > 0)
    const cancelled = await call('POST', '/melete/cancel', {})
    assert.equal(cancelled.status, 200)
    assert.equal((await jobOf()).state, 'cancelled')
    await waitFor(() => abortObserved > 0)
    assert.equal((await call('GET', '/melete/state')).body.reviews.length, 0)
    const again = await call('POST', '/melete/cancel', {})
    assert.equal(again.status, 409)
    assert.equal(again.body.error, 'not-running')

    // 2. 迟到的模型回复：忽略 signal 的旧请求在取消后才返回，不应落盘也不应覆盖状态
    mode = 'late-reply'
    streamStarted = 0
    const startedLate = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(startedLate.status, 202)
    await waitFor(() => Boolean(releaseLate))
    assert.equal((await call('POST', '/melete/cancel', {})).status, 200)
    assert.equal((await jobOf()).state, 'cancelled')
    releaseLate()
    await new Promise(resolve => setTimeout(resolve, 80))
    assert.equal((await jobOf()).state, 'cancelled')
    assert.equal((await call('GET', '/melete/state')).body.reviews.length, 0)

    // 3. 取消与保存同时发生：saveReview 落盘中途收到 /cancel，应清理落盘文件并保持 cancelled
    mode = 'valid'
    let releaseSave = null
    saveGate = new Promise(resolve => { releaseSave = resolve })
    let entered = false
    saveEntered = () => { entered = true }
    const startedSaveRace = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(startedSaveRace.status, 202)
    await waitFor(async () => { if (entered) return true; const j = await jobOf(); if (j.state === "error") throw new Error("JOB_ERR: " + JSON.stringify(j)); return false })
    assert.equal((await call('POST', '/melete/cancel', {})).status, 200)
    releaseSave()
    await new Promise(resolve => setTimeout(resolve, 100))
    const racedJob = await jobOf()
    assert.equal(racedJob.state, 'cancelled')
    assert.equal(racedJob.reviewId, '')
    assert.equal((await call('GET', '/melete/state')).body.reviews.length, 0, '取消与保存竞态后不应残留半成品记录')

    // 4. 中断后重新开始可正常完成并保存
    saveGate = null
    saveEntered = null
    const restarted = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(restarted.status, 202)
    await waitFor(async () => (await jobOf()).state === 'done')
    const doneJob = await jobOf()
    assert.ok(doneJob.reviewId)
    assert.equal((await call('GET', '/melete/state')).body.reviews.length, 1)
  } finally {
    await cleanup()
  }
})
