import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildDigest, citationId, queryContext, summarizeAiSignals } from '../src/dsh-digest-core.js'

test('AI evidence has a bounded budget and preserves surrounding turns and pivots', () => {
  const fixture = {
    user: [{ seq: 3, text: '先停一下，再核对输入。' }],
    ai: [
      { seq: 1, text: 'I will generate a new draft.' },
      { seq: 4, text: 'I stopped and will check the inputs.' },
      { seq: 7, text: 'I will inspect the original. However, I can use the backup. ' + 'Synthetic passage. '.repeat(40) },
    ],
    failures: [{ seq: 6, text: 'Synthetic tool error.' }],
  }
  const format = (_session, item, label, text) => `[${label}] ${text} 1234abcd #${item.seq}`
  const result = summarizeAiSignals([fixture], 650, format, String)
  assert.ok(result.text.length <= 650)
  assert.match(result.text, /AI 此前.*#1\n.*用户纠偏\/打断.*#3\n.*AI 随后.*#4/)
  assert.match(result.text, /AI 此前.*#4\n.*工具事件.*#6\n.*AI 随后.*#7/)
  assert.match(result.text, /AI 开头.*inspect.*#7\n.*AI 转折.*However.*#7/)
  assert.deepEqual([...result.sessions], [fixture])
})

test('citations preserve unique coordinates for both DSH session ID formats', () => {
  assert.equal(citationId('session-abc012de-0000-0000-0000-000000000000'), 'abc012de')
  assert.equal(citationId('fed345aa-0000-0000-0000-000000000000'), 'fed345aa')
})


test('context uses the newest log and rejects ambiguous or out-of-range sessions', async t => {
  const root = await mkdtemp(join(tmpdir(), 'melete-dsh-context-'))
  const oldHome = process.env.DSH_HOME
  process.env.DSH_HOME = root
  t.after(async () => {
    if (oldHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = oldHome
    await rm(root, { recursive: true, force: true })
  })
  const createdAt = Date.UTC(2026, 1, 9)
  const id = 'session-abcdef12-0000-4000-8000-000000000000'
  const writeLog = async (project, name, version, contents) => {
    const dir = join(root, 'sessions', project, name)
    await mkdir(dir, { recursive: true })
    const rows = [
      { type: 'session', id: name, createdAt, version },
      { type: 'user/message', seq: 1, data: { source: { kind: 'user' }, content: contents } },
      { type: 'assistant/message', seq: 2, data: { message: { content: '提到了用户 #2。' } } },
    ]
    const filename = version ? 'session.v4.jsonl' : 'session.jsonl'
    await writeFile(join(dir, filename), rows.map(row => JSON.stringify(row)).join('\n'))
  }
  await writeLog('sample-a', id, 0, 'Old synthetic message')
  await writeLog('sample-a', id, 4, 'Current synthetic message')
  const result = queryContext({ sessionId: 'abcdef12', seq: 1, since: createdAt, until: createdAt })
  assert.equal(result.items.find(item => item.isTarget).text, 'Current synthetic message')
  assert.equal(queryContext({ sessionId: 'abcdef12', seq: 1, until: createdAt - 1 }).reason, 'out-of-range')
  const { domains, stats } = buildDigest({ maxChars: 2500 })
  assert.match(domains.I, /Current synthetic message/)
  assert.doesNotMatch(domains.I, /提到了用户/)
  assert.equal(stats.rhythmDetail.hours_24.length, 24)
  assert.equal(stats.rhythmDetail.monthly_intensity.length, 12)
  assert.equal(stats.rhythmDetail.shichen_12.length, 12)
  assert.equal(stats.shareStats.activeDays, 1)
  assert.equal(stats.shareStats.longestStreak, 1)
  await writeLog('sample-b', 'abcdef12-9999-4000-8000-000000000000', 4, 'Different synthetic message')
  assert.equal(queryContext({ sessionId: 'abcdef12', seq: 1 }).reason, 'ambiguous-session-id')
  assert.equal(queryContext({ sessionId: id, seq: 1 }).found, true)
})
