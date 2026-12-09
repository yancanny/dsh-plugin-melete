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
