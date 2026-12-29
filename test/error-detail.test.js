// License notice: Author-owned code from v0.4.0 is MITNC-1.1 (see LICENSE); prior contributions co-authored by Clever530 (3d9100a / 7d23309) remain Apache-2.0 (see LICENSE-APACHE-2.0 & NOTICE) with subsequent modifications noted per Apache-2.0 §4(b).
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { formatFailureDetail } from '../src/review-stages.js'

test('diagnostic formatter ignores free-form messages and unknown code tokens', () => {
  const token = 'synthetic_private_identifier_123'
  assert.equal(formatFailureDetail(new Error(token), { stage: 'writing' }), 'stage: writing')
  assert.equal(formatFailureDetail({ diagCode: token, stage: token, status: 502 }, { stage: 'writing' }), 'stage: writing · HTTP 502')
})

/**
 * 端到端合成验证“失败诊断”：
 * 1. 模型返回非 JSON → bad-output + 安全公开阶段与 invalid-json，不泄漏模型正文；
 * 2. 平台 LlmFailure → bad-output + HTTP 状态码 + 平台错误码 + 阶段，不泄漏原始消息中的密钥或路径；
 * 3. 已知错误码（no-model）→ 友好九语文案已足够清晰，detail 保持为空。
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

test('job.detail surfaces safe public stage, HTTP status, and error code without leaking secrets or paths', async () => {
  const home = await mkdtemp(join(tmpdir(), 'melete-errdetail-'))
  const previous = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME, DSH_HOME: process.env.DSH_HOME }
  process.env.USERPROFILE = home
  process.env.HOME = home
  process.env.DSH_HOME = join(home, '.dsh')
  try {
    const sessionDir = join(process.env.DSH_HOME, 'sessions', 'proj-smoke', 'sess-smoke')
    await mkdir(sessionDir, { recursive: true })
    const now = Date.now()
    const lines = [
      { type: 'session', version: 4, id: 'sess-smoke', createdAt: now, cwd: join(home, 'proj-smoke') },
      { seq: 1, type: 'user/message', time: now, data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '我们这个月的复盘节奏挺稳的。' }] } },
      { seq: 2, type: 'assistant/message', time: now + 1000, data: { message: { role: 'assistant', model: 'smoke-model', content: [{ type: 'text', text: '好的，这个月的协作整体是顺畅的。' }] } } },
    ]
    await writeFile(join(sessionDir, 'session.jsonl'), lines.map(line => JSON.stringify(line)).join('\n'), 'utf8')

    let responder = () => ({ chunks: [] })
    const llm = {
      listModels: async () => [{ provider: 'smoke-provider', model: 'smoke-model', label: 'smoke-provider/smoke-model' }],
      prepareCall: async (config, signal) => {
        if (signal?.aborted) throw signal.reason ?? Object.assign(new Error('aborted'), { name: 'AbortError' })
        return {
          config: { provider: config.provider, model: config.model, maxTokens: config.maxTokens },
          stream: async function* () {
            for (const chunk of responder().chunks) yield chunk
          },
        }
      },
    }
    let handler = null
    let selection = { provider: 'smoke-provider', model: 'smoke-model' }
    const ctx = {
      effect: fn => fn(),
      webServer: { register: config => { handler = config.handler } },
      get: key => {
        if (key === 'llm') return llm
        if (key === 'connection') return { requestRejection: () => null }
        if (key === 'agentDefaultModel') return { currentSelection: () => selection }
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
      await handler(req, res, { principal: { kind: "owner" } })
      return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null }
    }
    const jobOf = async () => (await call('GET', '/melete/job')).body

    // 场景一：模型返回非 JSON → bad-output + stage + invalid-json
    responder = () => ({ chunks: [
      { type: 'text-delta', text: '抱歉，我无法给出结构化的结果。' },
      { type: 'finish', reason: { kind: 'stop' } },
    ] })
    const started = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(started.status, 202)
    await waitFor(async () => (await jobOf()).state === 'error')
    const jobA = await jobOf()
    assert.equal(jobA.error, 'bad-output')
    assert.match(jobA.detail, /stage: domain [HASI]/)
    assert.match(jobA.detail, /invalid-json/)

    // 场景二：平台 LlmFailure 含状态码、错误码及敏感描述 → 仅公开阶段、HTTP 状态码与错误码
    responder = () => ({ chunks: [
      { type: 'finish', reason: { kind: 'error', failure: { message: 'Bearer sk-secret-12345 at /Users/alice/private.json', code: 'NETWORK_ERROR', status: 502 } } },
    ] })
    const restarted = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(restarted.status, 202)
    await waitFor(async () => (await jobOf()).state === 'error')
    const jobB = await jobOf()
    assert.equal(jobB.error, 'bad-output')
    assert.match(jobB.detail, /stage: domain [HASI]/)
    assert.match(jobB.detail, /HTTP 502/)
    assert.match(jobB.detail, /NETWORK_ERROR/)
    assert.doesNotMatch(jobB.detail, /sk-secret-12345/)
    assert.doesNotMatch(jobB.detail, /\/Users\/alice/)

    // 场景三：已知错误码（no-model）不重复附带 detail
    selection = null
    const noModel = await call('POST', '/melete/review', { range: { kind: 'days', days: 7 }, lang: 'zh' })
    assert.equal(noModel.status, 202)
    await waitFor(async () => (await jobOf()).state === 'error')
    const jobC = await jobOf()
    assert.equal(jobC.error, 'no-model')
    assert.equal(jobC.detail, '')
  } finally {
    process.env.USERPROFILE = previous.USERPROFILE
    process.env.HOME = previous.HOME
    process.env.DSH_HOME = previous.DSH_HOME
    await rm(home, { recursive: true, force: true })
  }
})
