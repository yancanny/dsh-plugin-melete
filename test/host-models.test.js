import assert from 'node:assert/strict'
import test from 'node:test'
import { availableModels } from '../src/host.js'

test('availableModels skips listModels without a provider and catches async rejections safely', async () => {
  let calledWith = null
  const mockCtx = (listModels) => ({
    get(key) {
      if (key === 'llm') return { listModels }
      return null
    },
  })

  // Missing provider must never invoke listModels(undefined)
  const empty = await availableModels(mockCtx(provider => {
    calledWith = provider
    return Promise.reject(Object.assign(new Error(`no adapter registered for provider "${provider}"`), { code: 'NO_ADAPTER' }))
  }), null)
  assert.deepEqual(empty, [])
  assert.equal(calledWith, null)

  // Async rejection from listModels(provider) must be caught cleanly without unhandledRejection
  const rejected = await availableModels(mockCtx(async provider => {
    calledWith = provider
    throw Object.assign(new Error('NO_ADAPTER'), { code: 'NO_ADAPTER' })
  }), { provider: 'deepseek-account', model: 'deepseek-chat' })
  assert.deepEqual(rejected, [])
  assert.equal(calledWith, 'deepseek-account')

  // Valid async response normalizes model entries and defaults provider
  const listed = await availableModels(mockCtx(async provider => {
    assert.equal(provider, 'deepseek-account')
    return [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }, { model: 'deepseek-reasoner' }]
  }), { provider: 'deepseek-account', model: 'deepseek-chat' })
  assert.deepEqual(listed, [
    { provider: 'deepseek-account', model: 'deepseek-chat', label: 'DeepSeek Chat' },
    { provider: 'deepseek-account', model: 'deepseek-reasoner', label: 'deepseek-account · deepseek-reasoner' },
  ])
})

test('availableModels enumerates all registered providers via listProviders and isolates per-provider failures', async () => {
  const calls = []
  const ctx = {
    get(key) {
      if (key === 'llm') {
        return {
          listProviders: () => [
            { id: 'deepseek-account', name: 'DeepSeek' },
            { id: 'broken-provider', name: 'Broken' },
            { id: 'magpie', name: 'Magpie' },
          ],
          listModels: async provider => {
            calls.push(provider)
            if (provider === 'deepseek-account') {
              return [
                { provider: 'deepseek-account', id: 'deepseek-chat', name: 'DeepSeek Chat' },
                { provider: 'deepseek-account', id: 'deepseek-reasoner', name: 'R1 Reasoner' },
              ]
            }
            if (provider === 'broken-provider') {
              throw Object.assign(new Error('not signed in'), { code: 'ACCOUNT_SIGN_IN_REQUIRED' })
            }
            if (provider === 'magpie') {
              return [
                { provider: 'magpie', id: 'trae-cn/deepseek-v4.1-flash-max', name: 'DeepSeek V4.1 Flash · routing group' },
              ]
            }
            return []
          },
        }
      }
      return null
    },
  }

  // Even when the active default model is on magpie, DeepSeek account models must still be listed
  const listed = await availableModels(ctx, { provider: 'magpie', model: 'trae-cn/deepseek-v4.1-flash-max' })
  assert.deepEqual(calls.sort(), ['broken-provider', 'deepseek-account', 'magpie'])
  assert.deepEqual(listed, [
    { provider: 'deepseek-account', model: 'deepseek-chat', label: 'DeepSeek Chat' },
    { provider: 'deepseek-account', model: 'deepseek-reasoner', label: 'DeepSeek · R1 Reasoner' },
    { provider: 'magpie', model: 'trae-cn/deepseek-v4.1-flash-max', label: 'Magpie · DeepSeek V4.1 Flash · routing group' },
  ])
})

test('POST /melete/review awaits availableModels and accepts cross-provider model override', async () => {
  const { default: hostPlugin } = await import('../src/host.js')
  let handler = null
  const mockCtx = {
    webServer: { register(route) { handler = route.handler } },
    effect(fn) { fn() },
    get(key) {
      if (key === 'connection') return { requestRejection: () => 0 }
      if (key === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'magpie', model: 'trae-cn/deepseek-v4.1-flash-max' }) }
      if (key === 'llm') {
        return {
          listProviders: () => [
            { id: 'deepseek-account', name: 'DeepSeek' },
            { id: 'magpie', name: 'Magpie' },
          ],
          listModels: async provider => {
            if (provider === 'deepseek-account') return [{ provider: 'deepseek-account', id: 'deepseek-chat', name: 'DeepSeek Chat' }]
            if (provider === 'magpie') return [{ provider: 'magpie', id: 'trae-cn/deepseek-v4.1-flash-max', name: 'DeepSeek V4.1 Flash' }]
            return []
          },
        }
      }
      return null
    },
  }
  hostPlugin.apply(mockCtx)
  assert.equal(typeof handler, 'function')

  const call = async (method, url, body) => {
    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body))
    const req = { method, url, headers: {}, [Symbol.asyncIterator]: async function* () { if (payload) yield payload } }
    const res = { statusCode: 0, headers: {}, body: '', headersSent: false }
    res.setHeader = (k, v) => { res.headers[String(k).toLowerCase()] = v }
    res.end = chunk => { res.body = chunk ? chunk.toString() : ''; res.headersSent = true }
    await handler(req, res)
    return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null }
  }

  // Unknown model override returns 400 no-model instead of throwing TypeError on Promise.find
  const bad = await call('POST', '/melete/review', {
    range: { kind: 'days', days: 7 },
    model: { provider: 'deepseek-account', model: 'non-existent-model' },
  })
  assert.equal(bad.status, 400)
  assert.deepEqual(bad.body, { error: 'no-model' })

  // GET /melete/state returns both DeepSeek account and Magpie models
  const st = await call('GET', '/melete/state')
  assert.equal(st.status, 200)
  assert.equal(st.body.models.length, 2)
  assert.equal(st.body.models[0].provider, 'deepseek-account')
  assert.equal(st.body.models[1].provider, 'magpie')
})

test('Melete routes require an owner Peer on current DSH and still use legacy admission on older DSH', async () => {
  const { default: hostPlugin } = await import('../src/host.js')
  let registered
  let connection = { admit() { assert.fail('WebServer already handles admission') } }
  hostPlugin.apply({
    webServer: { register(route) { registered = route } },
    effect: register => register(),
    get: key => key === 'connection' ? connection : undefined,
  })
  assert.equal(registered.auth, 'required')

  async function status(peer) {
    const req = { method: 'GET', url: '/melete/job', headers: {} }
    const res = { setHeader() {}, end() {} }
    await registered.handler(req, res, peer)
    return res.statusCode
  }

  assert.equal(await status({ principal: { kind: 'owner' } }), 200)
  assert.equal(await status({ principal: { kind: 'guest' } }), 403)
  assert.equal(await status(), 403)
  connection = { requestRejection: () => 401 }
  assert.equal(await status(), 401)
  connection = { requestRejection: () => null }
  assert.equal(await status(), 200)
})


test('readChangelogs loads all 9 languages and falls back safely when optional files are absent', async () => {
  const { readChangelogs } = await import('../src/host.js')
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')

  const all = readChangelogs()
  for (const code of ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt']) {
    assert.equal(typeof all[code], 'string', `missing changelog for ${code}`)
    assert.match(all[code], /0\.3\.1/)
  }

  const partialDir = mkdtempSync(join(tmpdir(), 'melete-cl-'))
  try {
    writeFileSync(join(partialDir, 'CHANGELOG.md'), '# Changelog\n\n## 0.3.1\n\n- English fallback\n')
    const partial = readChangelogs(partialDir)
    assert.match(partial.en, /English fallback/)
    assert.equal(partial.ko, undefined)
  } finally {
    rmSync(partialDir, { recursive: true, force: true })
  }
})
