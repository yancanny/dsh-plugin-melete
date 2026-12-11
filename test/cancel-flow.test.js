import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

/**
 * 端到端验证“中断复盘”：页面点中断 → POST /cancel → 主机掐断模型调用 → job 变为 cancelled。
 * 用临时 HOME/DSH_HOME 隔离真实数据，mock llm 服务让流式调用一直挂起直到 signal 中止。
 */

const waitFor = async (fn, ms = 8000) => {
  const deadline = Date.now() + ms
  while (Date.now() < deadline) {
    const value = await fn()
    if (value) return value
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  throw new Error('condition timeout')
}

test('POST /cancel aborts a running review, marks the job cancelled, and allows a fresh start', async () => {
  const home = await mkdtemp(join(tmpdir(), 'melete-cancel-'))
  const previous = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME, DSH_HOME: process.env.DSH_HOME }
  process.env.USERPROFILE = home
  process.env.HOME = home
  process.env.DSH_HOME = join(home, '.dsh')
  try {
    // 伪造一段包含用户发言的 DSH 会话记录，让复盘流程能走到模型调用阶段
    const sessionDir = join(process.env.DSH_HOME, 'sessions', 'proj-smoke', 'sess-smoke')
    await mkdir(sessionDir, { recursive: true })
    const now = Date.now()
    const lines = [
      { type: 'session', version: 4, id: 'sess-smoke', createdAt: now, cwd: join(home, 'proj-smoke') },
      { seq: 1, type: 'user/message', time: now, data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '今天我们一起把复盘插件的中断功能做完了，过程比预期顺利。' }] } },
      { seq: 2, type: 'assistant/message', time: now + 1000, data: { message: { role: 'assistant', model: 'smoke-model', content: [{ type: 'text', text: '是的，这次协作从设计到验证都很顺畅，你主导节奏，我负责落地。' }] } } },
    ]
    await writeFile(join(sessionDir, 'session.jsonl'), lines.map(line => JSON.stringify(line)).join('\n'), 'utf8')

    // mock llm：prepareCall 遵守 signal（与 DSH 平台契约一致），流式调用挂起至被中止
    let streamStarted = 0
    let abortObserved = 0
    const llm = {
      listModels: async () => [{ provider: 'smoke-provider', model: 'smoke-model', label: 'smoke-provider/smoke-model' }],
      prepareCall: async (config, signal) => {
        if (signal?.aborted) throw signal.reason ?? Object.assign(new Error('aborted'), { name: 'AbortError' })
        return {
          config: { provider: config.provider, model: config.model, maxTokens: config.maxTokens },
          stream: async function* (options) {
            streamStarted++
            await new Promise(resolve => {
              if (options.signal?.aborted) return resolve()
              options.signal?.addEventListener('abort', () => resolve(), { once: true })
            })
            abortObserved++
            throw Object.assign(new Error('This operation was aborted'), { name: 'AbortError' })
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
        return null
      },
    }
    const host = await import('../src/host.js')
    host.default.apply(ctx)
    assert.ok(handler, '/melete 路由应当已注册')

    const makeRes = () => {
      const res = { statusCode: 0, headers: {}, body: '', headersSent: false }
      res.setHeader = (key, value) => { res.headers[String(key).toLowerCase()] = value }
      res.writeHead = (code, headers) => { res.statusCode = code; Object.assign(res.headers, headers || {}); res.headersSent = true }
      res.end = chunk => { res.body = chunk ? chunk.toString() : ''; res.headersSent = true }
      return res
    }
    const call = async (method, path, body) => {
      const payload = body === undefined ? null : Buffer.from(JSON.stringify(body))
      const req = { method, url: path, headers: {}, [Symbol.asyncIterator]: async function* () { if (payload) yield payload } }
      const res = makeRes()
      await handler(req, res)
      return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null }
    }

    // 空闲时取消：应当被拒绝
    const idle = await call('POST', '/melete/cancel', {})
    assert.equal(idle.status, 409)
    assert.equal(idle.body.error, 'not-running')

    // 启动复盘：进入 writing 后模型调用挂起
    const started = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(started.status, 202)
    const jobState = async () => (await call('GET', '/melete/job')).body.state
    await waitFor(async () => ['reading', 'writing'].includes(await jobState()))
    assert.ok(streamStarted > 0, '模型调用应当已经开始')

    // 中断：主机掐断模型调用，job 变为 cancelled，且不落盘复盘
    const cancelled = await call('POST', '/melete/cancel', {})
    assert.equal(cancelled.status, 200)
    await waitFor(async () => await jobState() === 'cancelled')
    assert.ok(abortObserved > 0, '模型调用应当观察到中止信号')
    assert.equal(existsSync(join(home, '.melete', 'reviews')), false, '被中断的复盘不应保存')
    const job = (await call('GET', '/melete/job')).body
    assert.equal(job.reviewId, '')
    assert.equal(job.error, '')

    // 取消之后可以再次启动复盘（busy 守卫已解除），再次中断验证可重复
    const restarted = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(restarted.status, 202)
    await waitFor(async () => ['reading', 'writing'].includes(await jobState()))
    const cancelledAgain = await call('POST', '/melete/cancel', {})
    assert.equal(cancelledAgain.status, 200)
    await waitFor(async () => await jobState() === 'cancelled')
  } finally {
    process.env.USERPROFILE = previous.USERPROFILE
    process.env.HOME = previous.HOME
    process.env.DSH_HOME = previous.DSH_HOME
    await rm(home, { recursive: true, force: true })
  }
})