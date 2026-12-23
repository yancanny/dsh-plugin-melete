import test from 'node:test'
import assert from 'node:assert/strict'
import { loadLens, toMarkdown } from '../src/review.js'
import { buildLocalMemorySkeleton, buildMemoryInputFromReview, filterMemoryForExport, normalizeMemorySpace, sanitizeMemoryEdits } from '../src/memory-space.js'
import { runReviewStages } from '../src/review-stages.js'
import { exportReviewHtml } from '../src/review-export.js'
import { isStaticHtml } from '../src/static-html.mjs'

const raw1 = '先不要直接改旧目录，先画个草图看看'
const where1 = '2026-12-20 · Melete · abcd1234 #1'
const raw2 = '凌晨两点有点累，但还是把切片查明白了'
const where2 = '2026-12-22 · Melete · abcd1234 #2'
const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const reviewFixture = {
  meta: { id: 'mneme-1', range: '2026-12-10 ~ 2026-12-23', lang: 'zh', sources: ['dsh'], by: 'test-model', lens: '0.5.3', generation: { stages: 2 }, createdAt: '2026-12-23T00:00:00Z' },
  title: '先封闸再放行',
  experiments: [],
  mirrors: [{ dimension: 'H1.1', eventTitle: '先锁目录', title: '先立边界', body: '改动前明确范围。', gain: '少返工', cost: '起步慢', evidence: [{ quote: raw1, where: where1 }] }],
  ai_side: { mirrors: [{ dimension: 'A2.1', eventTitle: '切片排查', title: '复核了坐标', body: '查出少写了偏移。', polarity: 'positive', evidence: [{ quote: raw2, where: where2 }] }] },
  society: [],
  self: [{ dimension: 'I1.1', eventTitle: '深夜疲劳', title: '累但想看结果', body: '记下凌晨的节奏。', perspective: '节律线索', signals: ['凌晨收尾'], evidence: [{ quote: raw2, where: where2 }] }],
  portraitTraits: [{ slot: 'aura', badge: '守门签', title: '先封闸的人', blurb: '喜欢先划清楚边界。', altRead: '也可能怕误伤旧稿', evidence: [{ quote: raw1, where: where1 }] }],
  aiLetter: {
    scope: 'full',
    title: '收工后的真话',
    toneTag: '直说',
    blocks: [{ kind: 'p', text: '你说先不要直接改的时候最清醒。' }],
    highlights: [{ phrase: '先不要直接改', quote: raw1, where: where1, alt: '防返工' }],
    signoff: '你的搭档',
    colophon: { displayName: 'Test Writer', modelId: 'tw-1', basis: 'response', writerRole: 'reviewer-only', generatedAt: '2026-12-23' },
  },
}

test('memory space normalizes curated items, allows mood scraps, and filters private fields on public export', () => {
  const input = buildMemoryInputFromReview(reviewFixture)
  assert.ok(input.count >= 2)
  assert.ok(input.projects.includes('Melete'))

  const curated = normalizeMemorySpace({
    headline: '十二月收口周',
    lead: '把五步骨架慢慢落到了地上。',
    threads: [{
      id: 'th-1', title: 'Melete 五步重构', span: '12.20 — 12.23', status: 'active', summary: '把记忆空间和来信接起来。',
      linkedDims: ['H1.1'],
      beats: [{ label: '立下边界', note: '先要草图', date: '2026-12-20', kind: 'start', evidence: [{ id: 'E01', hint: '先不要直接改' }] }],
    }],
    drawers: [{ id: 'dr-1', title: '渲染排查', span: '12.22', status: 'done', summary: '修掉了遮挡穿透。', outcome: '双材质清爽', evidence: [{ id: 'E02', hint: '切片查明白' }] }],
    scraps: [
      { id: 'sc-1', title: '凌晨那口气', note: 'PRIVATE_MOOD_NOTE 累到不想睡', kind: 'mood', evidence: [{ id: 'E02', hint: '有点累' }] },
      { id: 'sc-2', title: '临时起意', note: '顺手想加个小光标', kind: 'spark', evidence: [{ id: 'E01', hint: '草图' }] },
    ],
    openEnds: [{ id: 'oe-1', title: '下轮同步', where: 'AGY / Magpie', note: '留待下期校验。', evidence: [{ id: 'E01', hint: '先不要' }] }],
  }, { byId: input.byId, byRef: input.byRef })

  assert.equal(curated.source, 'curated')
  assert.equal(curated.threads.length, 1)
  assert.equal(curated.scraps.length, 2)

  const edits = sanitizeMemoryEdits({ pinned: ['dr-1', 'bad key!'], hidden: ['oe-1'], notes: { 'th-1': 'PRIVATE_USER_FOOTNOTE 这一周真忙', 'bad!': 'nope' } })
  assert.deepEqual(edits.pinned, ['dr-1'])
  assert.deepEqual(edits.hidden, ['oe-1'])
  assert.equal(edits.notes['th-1'], 'PRIVATE_USER_FOOTNOTE 这一周真忙')

  const full = filterMemoryForExport({ ...reviewFixture, memory: curated, memoryEdits: edits }, { includeSelf: true })
  assert.equal(full.scraps.length, 2)
  assert.equal(full.openEnds.length, 0)
  assert.equal(full.threads[0].userNote, 'PRIVATE_USER_FOOTNOTE 这一周真忙')

  const pub = filterMemoryForExport({ ...reviewFixture, memory: curated, memoryEdits: edits }, { includeSelf: false })
  assert.equal(pub.scraps.length, 1)
  assert.equal(pub.scraps[0].kind, 'spark')
  assert.doesNotMatch(JSON.stringify(pub), /PRIVATE_MOOD_NOTE|PRIVATE_USER_FOOTNOTE/)

  const md = toMarkdown({ ...reviewFixture, memory: curated, memoryEdits: edits })
  assert.match(md, /## 记忆空间/)
  assert.match(md, /PRIVATE_USER_FOOTNOTE/)
})

test('buildLocalMemorySkeleton produces grounded fallback when review has no curated memory', () => {
  const skel = buildLocalMemorySkeleton(reviewFixture)
  assert.equal(skel.source, 'local')
  assert.ok(skel.threads.length >= 1)
  assert.ok(skel.scraps.length >= 1)
})

test('runReviewStages runs parallel memory stage when includeMemorySpace is true', async () => {
  const stages = []
  const { body } = await runReviewStages({
    lens: loadLens().text,
    digest: { text: `- [用户 #1] 「${raw1}」 · ${where1}` },
    lang: 'zh',
    enabled: false,
    includeMemorySpace: true,
    parse: JSON.parse,
    onStage: (s, st) => stages.push(`${s}:${st}`),
    complete: async (_prompt, stage) => {
      if (stage === 'summary') return JSON.stringify({ title: '收口', summary: '总结', question: '下次呢？' })
      if (stage === 'memory') return JSON.stringify({
        headline: '年鉴试跑',
        lead: '这一期主线清楚。',
        threads: [{ id: 'th-1', title: '边界先立', span: '12.20', status: 'active', summary: '先画草图。', beats: [{ label: '起念', note: '先锁目录', kind: 'start', evidence: [{ id: 'E01', hint: '先不要' }] }] }],
        drawers: [], scraps: [], openEnds: [],
      })
      return JSON.stringify({
        cards: [{ dimension: stage + '1.1', eventTitle: '先锁目录', title: '边界清晰', body: '改动前限定范围。', judgment: '稳。', counterHypothesis: '任务小。', evidence: [{ id: 'E01', hint: '先不要' }] }],
      })
    },
  })
  assert.ok(stages.includes('memory:running'))
  assert.ok(stages.includes('memory:done'))
  assert.equal(body.memory.headline, '年鉴试跑')
})

test('exportReviewHtml renders all 5 steps as pure static HTML, embeds PNG safely, and strips private data on includeSelf=false', () => {
  const fullHtml = exportReviewHtml({
    ...reviewFixture,
    memory: {
      source: 'curated', headline: '十二月收口', lead: '主线清楚。',
      threads: [{ id: 'th-1', title: '五步重构', span: '12.20–12.23', status: 'active', summary: '落下了五步骨架。', beats: [] }],
      drawers: [], scraps: [{ id: 'sc-1', title: '凌晨疲劳', note: 'PRIVATE_MOOD_SCRAP', kind: 'mood', evidence: [] }], openEnds: [],
    },
    memoryEdits: { pinned: [], hidden: [], notes: { 'th-1': 'PRIVATE_FOOTNOTE' } },
  }, { includeSelf: true, showVerifiedSources: true, sculpturePng: TINY_PNG })

  assert.equal(isStaticHtml(fullHtml), true)
  assert.match(fullHtml, /id="domain-M"/)
  assert.match(fullHtml, /id="domain-L"/)
  assert.match(fullHtml, /id="domain-I"/)
  assert.match(fullHtml, /先封闸的人/)
  assert.match(fullHtml, /data:image\/png;base64,iVBORw0KGgo/)
  assert.match(fullHtml, /PRIVATE_FOOTNOTE/)

  const pubHtml = exportReviewHtml({
    ...reviewFixture,
    memory: {
      source: 'curated', headline: '十二月收口', lead: '主线清楚。',
      threads: [{ id: 'th-1', title: '五步重构', span: '12.20–12.23', status: 'active', summary: '落下了五步骨架。', beats: [] }],
      drawers: [], scraps: [{ id: 'sc-1', title: '凌晨疲劳', note: 'PRIVATE_MOOD_SCRAP', kind: 'mood', evidence: [] }], openEnds: [],
    },
    memoryEdits: { pinned: [], hidden: [], notes: { 'th-1': 'PRIVATE_FOOTNOTE' } },
  }, { includeSelf: false, sculpturePng: TINY_PNG })

  assert.equal(isStaticHtml(pubHtml), true)
  assert.doesNotMatch(pubHtml, /id="domain-L"|id="domain-I"|先封闸的人|PRIVATE_MOOD_SCRAP|PRIVATE_FOOTNOTE|data:image\/png/)

  // Reject unsafe src attributes in static HTML sanitizer
  assert.equal(isStaticHtml('<img src="https://evil.example/a.png">'), false)
  assert.equal(isStaticHtml('<img src="data:image/svg+xml;base64,PHN2Zz4=">'), false)
  assert.equal(isStaticHtml(`<img src="${TINY_PNG}">`), true)
})
