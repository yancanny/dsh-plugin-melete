import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

const makeHome = async (t, count = 12) => {
  const home = await mkdtemp(join(tmpdir(), 'melete-reading-progress-'))
  const previous = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE, DSH_HOME: process.env.DSH_HOME }
  process.env.HOME = home
  process.env.USERPROFILE = home
  process.env.DSH_HOME = join(home, '.dsh')
  t.after(async () => {
    if (previous.HOME === undefined) delete process.env.HOME
    else process.env.HOME = previous.HOME
    if (previous.USERPROFILE === undefined) delete process.env.USERPROFILE
    else process.env.USERPROFILE = previous.USERPROFILE
    if (previous.DSH_HOME === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous.DSH_HOME
    await rm(home, { recursive: true, force: true })
  })
  for (let i = 0; i < count; i++) {
    const dir = join(process.env.DSH_HOME, 'sessions', 'project', 'session-' + i)
    await mkdir(dir, { recursive: true })
    const time = Date.now() - 120000 + i
    await writeFile(join(dir, 'session.jsonl'), [
      { type: 'session', version: 4, id: 'abcd000' + i, createdAt: time, cwd: join(home, 'project') },
      { type: 'user/message', seq: 1, time, data: { source: { kind: 'user' }, content: 'Synthetic reading progress line ' + i } },
      { type: 'assistant/message', seq: 2, time: time + 1, data: { message: { model: 'synthetic', content: 'Synthetic answer ' + i } } },
    ].map(line => JSON.stringify(line)).join('\n'), 'utf8')
  }
  return home
}

test('async digest reports each local session and matches the synchronous digest', async t => {
  await makeHome(t, 5)
  const { buildDigest, buildDigestAsync } = await import('../src/dsh-digest-core.js')
  const sync = buildDigest({ since: 0, until: Date.now() + 1000 })
  const seen = []
  let timerTicks = 0
  const timer = setInterval(() => { timerTicks++ }, 0)
  try {
    const result = await buildDigestAsync({ since: 0, until: Date.now() + 1000, onProgress: value => seen.push(value) })
    assert.deepEqual(seen[0], { phase: 'scanning', done: 0, total: 0 })
    const reading = seen.filter(value => value.phase === 'reading')
    assert.deepEqual(reading[0], { phase: 'reading', done: 0, total: 5 })
    assert.deepEqual(reading.at(-1), { phase: 'reading', done: 5, total: 5 })
    assert.equal(reading.length, 6)
    assert.ok(reading.every((value, index) => index === 0 || value.done === reading[index - 1].done + 1))
    assert.deepEqual(seen.at(-1), { phase: 'digesting', done: 5, total: 5 })
    assert.equal(result.text, sync.text)
    assert.deepEqual(result.stats, sync.stats)
    assert.ok(timerTicks > 0, 'reading yields to other work between sessions')
  } finally {
    clearInterval(timer)
  }
})

test('async digest can be aborted during reading', async t => {
  await makeHome(t, 5)
  const { buildDigestAsync } = await import('../src/dsh-digest-core.js')
  const controller = new AbortController()
  const seen = []
  await assert.rejects(
    buildDigestAsync({ since: 0, until: Date.now() + 1000, signal: controller.signal, onProgress: value => {
      seen.push(value)
      if (value.done === 1) controller.abort()
    } }),
    error => error?.name === 'AbortError',
  )
  assert.equal(seen.at(-1).done, 1)
})

test('host job exposes live reading progress and clears it before writing', async t => {
  const home = await makeHome(t, 12)
  let handler
  const ctx = {
    effect: fn => fn(),
    webServer: { register: config => { handler = config.handler } },
    get: key => key === 'connection' ? { requestRejection: () => null } : null,
  }
  const host = await import('../src/host.js')
  host.default.apply(ctx)
  assert.ok(handler)
  const call = async (method, path, body) => {
    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body))
    const req = { method, url: path, headers: {}, [Symbol.asyncIterator]: async function* () { if (payload) yield payload } }
    const res = {
      statusCode: 0, headers: {}, body: '', headersSent: false,
      setHeader(key, value) { this.headers[key] = value },
      writeHead(code, headers) { this.statusCode = code; Object.assign(this.headers, headers || {}); this.headersSent = true },
      end(chunk) { this.body = chunk ? chunk.toString() : ''; this.headersSent = true },
    }
    await handler(req, res, { principal: { kind: "owner" } })
    return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null }
  }
  const started = await call('POST', '/melete/review', { range: { kind: 'days', days: 30 }, lang: 'zh' })
  assert.equal(started.status, 202)
  const snapshots = []
  for (let i = 0; i < 150; i++) {
    const job = (await call('GET', '/melete/job')).body
    snapshots.push({ state: job.state, reading: job.reading })
    if (job.state !== 'reading') break
    await new Promise(resolve => setImmediate(resolve))
  }
  const reading = snapshots.filter(item => item.state === 'reading' && item.reading)
  assert.ok(reading.length > 0, 'polling sees reading while the job is still reading the local logs')
  const counting = reading.filter(item => item.reading.phase === 'reading')
  assert.ok(counting.length > 0)
  assert.ok(counting.every(item => item.reading.total === 12 && item.reading.done >= 0 && item.reading.done <= 12))
  assert.ok(counting.some(item => item.reading.done > 0 && item.reading.done < 12), 'intermediate counts are visible')
  assert.ok(reading.some(item => item.reading.phase === 'scanning' || item.reading.phase === 'digesting'), 'substage labels are exposed')
  const terminal = snapshots.at(-1)
  assert.notEqual(terminal.state, 'reading')
  assert.equal(terminal.reading, null)
  assert.ok(home)
})
