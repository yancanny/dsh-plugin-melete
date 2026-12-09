import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

test('loads legacy and corrupt-JSON reports and deletes only the selected review or DSH data', async t => {
  const home = await mkdtemp(join(tmpdir(), 'melete-dsh-store-'))
  const previousHome = process.env.HOME
  process.env.HOME = home
  t.after(async () => {
    if (previousHome === undefined) delete process.env.HOME
    else process.env.HOME = previousHome
    await rm(home, { recursive: true, force: true })
  })
  const { ROOT, deleteAll, deleteReview, listReviews, readReview, readSettings, saveReview, saveSettings } = await import('../src/store.js')
  assert.equal(ROOT, join(home, '.melete'))
  const savedKo = await saveSettings({ language: 'ko' })
  assert.equal(savedKo.language, 'ko')
  assert.equal((await readSettings()).language, 'ko')
  const reviews = join(ROOT, 'reviews')
  const cacheDir = join(ROOT, 'cache')
  const sibling = join(ROOT, 'antigravity', 'reviews')
  await mkdir(reviews, { recursive: true })
  await mkdir(cacheDir, { recursive: true })
  await writeFile(join(cacheDir, 'entry.json'), '{}')
  await mkdir(sibling, { recursive: true })
  await writeFile(join(sibling, 'keep.md'), 'Synthetic sibling platform record.')
  await writeFile(join(reviews, 'broken-1.json'), '{')
  await writeFile(join(reviews, 'broken-1.md'), '---\r\ndate: 2026-02-09\r\nrange: "2026-02-08 ~ 2026-02-09"\r\n---\r\n# An old review\r\n\r\nSynthetic body')
  await saveReview({ meta: { id: 'latest-1', createdAt: '2026-02-12' }, title: 'New review' }, 'Synthetic new report')
  assert.equal((await readReview('broken-1')).markdown, '# An old review\r\n\r\nSynthetic body')
  assert.deepEqual((await listReviews()).map(item => [item.title, item.range]), [
    ['New review', undefined], ['An old review', '2026-02-08 ~ 2026-02-09'],
  ])
  assert.equal(await deleteReview('broken-1'), true)
  assert.equal(await readReview('broken-1'), null)
  assert.equal((await readReview('latest-1')).title, 'New review')
  await deleteAll()
  assert.deepEqual(await listReviews(), [])
  await assert.rejects(() => readFile(join(cacheDir, 'entry.json'), 'utf8'))
  assert.equal(await readFile(join(sibling, 'keep.md'), 'utf8'), 'Synthetic sibling platform record.')
})
