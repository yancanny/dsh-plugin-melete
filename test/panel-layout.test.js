import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../dist/client.js', import.meta.url), 'utf8')
let module
let hookState = null
let hookIndex = 0
const React = {
  Component: class {},

  createElement: (type, props, ...children) => ({ type, props, children }),
  useEffect() {},
  useRef: value => ({ current: value }),
  useState(value) {
    const initial = () => typeof value === 'function' ? value() : value
    if (!hookState) return [initial(), () => {}]
    const i = hookIndex++
    if (!(i in hookState)) hookState[i] = initial()
    return [hookState[i], next => { hookState[i] = typeof next === 'function' ? next(hookState[i]) : next }]
  },
}
const window = { __ModuleLoader__: { load: definition => { module = definition } } }
const marker = '    // ---------- 主面板 ----------'
runInNewContext(source.replace(marker, '    return { ReviewCards, Mirror, buildShareData, buildShareFilename, UltraDiscovery, publicMethodRequest };\n' + marker), { window, navigator: { language: 'en' } })
const { ReviewCards, Mirror, buildShareData, buildShareFilename, UltraDiscovery, publicMethodRequest } = module.factory(() => React)

function nodes(parent) {
  if (!parent || typeof parent !== 'object') return []
  if (Array.isArray(parent)) return parent.flatMap(nodes)
  return [parent, ...(parent.children || []).flatMap(nodes)]
}

function render(count, modern = true) {
  const mirrors = Array.from({ length: count }, (_, index) => ({
    dimension: 'H' + (index % 5 + 1), title: 'Synthetic card', body: 'Synthetic **review** details.',
    judgment: 'Synthetic basis.', counterHypothesis: 'Synthetic alternative.',
    evidence: [{ quote: 'Synthetic citation', where: 'abcdef12 #1' }],
  }))
  return nodes(ReviewCards({
    review: { meta: { id: 'synthetic', generation: modern ? { stages: 2 } : undefined }, mirrors },
    t: key => key, style: 'greek', lang: 'en',
  }))
}

test('layout gives the final card both columns when the cards after the lead are odd', () => {
  const withTail = render(4).filter(node => node.type === Mirror)
  assert.deepEqual(withTail.map(node => node.props.position), ['lead', 'regular', 'regular', 'tail'])
  assert.deepEqual(render(5).filter(node => node.type === Mirror).map(node => node.props.position), ['lead', 'regular', 'regular', 'regular', 'regular'])
  assert.equal(render(1).filter(node => node.type === Mirror)[0].props.position, 'lead')
})

test('legacy report can still render emphasis, evidence, and the report cover', () => {
  const legacy = render(1, false)
  const card = legacy.find(node => node.type === Mirror)
  const elements = nodes(Mirror(card.props))
  assert.ok(legacy.some(node => node.props?.className === 'mel-card mel-cover mel-cover-v2'))
  assert.equal(elements.find(node => node.props?.className === 'mel-highlight').children[0], 'review')
  assert.ok(!elements.some(node => node.props?.['aria-haspopup'] === 'dialog'))
})


test('postcard excludes the old shared summary when the report contains the private domain', () => {
  const review = {
    mirrors: [{ dimension: 'H1.1', title: 'Public observation', body: 'Public moment.' },
      { dimension: 'H1.2', domain: 'self', title: 'Misfiled entry', body: 'Private material.' }],
    self: [{ dimension: 'I1.1', title: 'Private card' }],
    share: { headline: 'Private headline', lines: ['Private line'], practices: ['Private practice'] },
    question: 'Private question',
  }
  const data = buildShareData(review, 'en')
  assert.match(JSON.stringify(data), /Public observation/)
  assert.doesNotMatch(JSON.stringify(data), /Private|Misfiled/)
  assert.equal(buildShareData({ ...review, self: [], mirrors: [] }, 'en').headline, 'Private headline')
  assert.notEqual(buildShareData({ ...review, self: [], mirrors: [], self_letter: 'Legacy letter' }, 'en').headline, 'Private headline')
})


test('legacy private letter is sealed in the shared reading panel', () => {
  const tree = nodes(ReviewCards({
    review: { title: 'Legacy sample', self_letter: 'Synthetic letter body' },
    t: key => key, style: 'greek', lang: 'en',
  }))
  assert.ok(tree.some(node => node.props?.className === 'mel-card mel-envelope'))
  assert.doesNotMatch(JSON.stringify(tree), /Synthetic letter body/)
})

test('switching away from Self-observation seals it again and each chapter gets its own question', () => {
  const props = {
    review: {
      meta: { id: 'four-question-fixture', generation: { stages: 2 } },
      mirrors: [{ dimension: 'H1.1', title: 'Synthetic usage card' }],
      self: [{ dimension: 'I1.1', title: 'Synthetic private card' }],
      question: 'Legacy overview question',
      chapterQuestions: { H: 'Synthetic usage question', I: 'Synthetic private question' },
    },
    t: key => key, style: 'greek', lang: 'en',
  }
  const get = () => { hookIndex = 0; return nodes(ReviewCards(props)) }
  const tab = (tree, key) => tree.find(node => node.props?.id === 'mel-tab-' + key)
  const envelope = tree => tree.find(node => node.props?.className === 'mel-card mel-envelope')
  hookState = []
  try {
    const home = get()
    assert.match(JSON.stringify(home), /Synthetic usage question/)
    tab(home, 'I').props.onClick()
    const firstVisit = get()
    assert.doesNotMatch(JSON.stringify(firstVisit), /Synthetic private question/)
    envelope(firstVisit).props.onClick()
    const open = get()
    assert.match(JSON.stringify(open), /Synthetic private question/)
    assert.doesNotMatch(JSON.stringify(open), /Synthetic usage question/)
    tab(open, 'H').props.onClick()
    tab(get(), 'I').props.onClick()
    assert.ok(envelope(get()))
    assert.doesNotMatch(JSON.stringify(get()), /Synthetic private question/)
  } finally { hookState = null }
})

test('multi-page share data excludes self by default, opts in via includeSelf, matches methods, and builds safe multilingual filenames', async () => {
  const { SAFE_FILENAME } = await import('../src/store.js')
  const review = {
    title: '2026 Synthetic Debrief',
    prelude: 'Short overview summary.',
    meta: {
      range: '2026-01-01 ~ 2026-12-07',
      generation: { stages: 2 },
      rhythmDetail: { monthly_intensity: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], anchor_moment: '2026-11-14 02:29' },
      shareStats: { sessions: 20, activeDays: 12, longestStreak: 5, toolCalls: 99 },
    },
    mirrors: [{ dimension: 'H1.1', title: 'Set scope first', body: 'You write clear goals before running.', highlight: 'clear goals' }],
    ai_side: { mirrors: [{ dimension: 'A2.2', title: 'Checked after pause', body: 'AI verified after pause.' }], note_to_ai: 'Verify before claiming.' },
    society: [{ dimension: 'S3.2', title: 'Reader test', body: 'Checked clarity for readers.' }],
    self: [{ dimension: 'I1.1', title: 'Private mood note', body: 'Felt tired on Friday.' }],
    chapterQuestions: { H: 'Q-H?', A: 'Q-A?', S: 'Q-S?', I: 'Q-I?' },
  }
  review.recentUpdate = { year: 2027, stats: { withUserInput: 2 }, summary: 'PRIVATE_RECENT_SUMMARY' }
  const pub = buildShareData(review, 'zh')
  assert.equal(pub.hCards.length, 1)
  assert.equal(pub.sessions, 20)
  assert.equal(pub.recentStats.year, 2027)
  assert.equal(pub.recentStats.count, 2)
  assert.doesNotMatch(JSON.stringify(pub), /PRIVATE_RECENT_SUMMARY/)
  assert.equal(pub.aCards.length, 1)
  assert.equal(pub.sCards.length, 1)
  assert.equal(pub.iCards.length, 0)
  assert.equal(pub.hasSelfAvailable, true)
  assert.ok(pub.methodPool.length >= 3)
  assert.equal(pub.anchorTime, '2026-11-14 02:29')
  assert.doesNotMatch(JSON.stringify(pub), /Private mood note|Q-I/)

  const withSelf = buildShareData(review, 'zh', {}, { includeSelf: true })
  assert.equal(withSelf.iCards.length, 1)
  assert.equal(withSelf.iQuestion, 'Q-I?')

  const zhName = buildShareFilename({ review, lang: 'zh', toolName: 'DSH', stamp: '20261207-1753', index: 1, ext: 'png' })
  const enName = buildShareFilename({ review, lang: 'en', toolName: 'Antigravity', stamp: '20261207-1753', index: 2, ext: 'png' })
  const jaName = buildShareFilename({ review, lang: 'ja', toolName: 'DSH', stamp: '20261207-1753', index: 3, ext: 'png' })
  assert.equal(zhName, 'Melete复盘-2026年度-DSH-20261207-1753-01.png')
  assert.equal(enName, 'Melete-2026-Antigravity-20261207-1753-02.png')
  assert.ok(SAFE_FILENAME.test(zhName))
  assert.ok(SAFE_FILENAME.test(enName))
  assert.ok(SAFE_FILENAME.test(jaName))
})

test('method discovery prepares only the selected public topic and remains usable offline', async () => {
  assert.equal(publicMethodRequest('  ', 'zh'), '')
  assert.match(publicMethodRequest('公开的长文写作技巧', 'zh'), /公开的长文写作技巧.*最多给三条/)
  const tree = nodes(UltraDiscovery({ lang: 'zh', topic: '长文核对出处', onChange() {} }))
  const request = tree.find(node => node.type === 'textarea')
  assert.match(request.props.value, /长文核对出处/)
  assert.equal(request.props.readOnly, true)
  assert.doesNotMatch(request.props.value, /PRIVATE_RECENT_SUMMARY/)
  const copy = tree.find(node => node.type === 'button')
  await copy.props.onClick() // Fixture has no clipboard or DOM. The visible request remains selectable.
})

test('released citation links, pager styles, and context clicks stay intact', () => {
  assert.match(source, /\.mel-cite-link \{/)
  assert.match(source, /^\.mel-evidence-pager \{/m)
  assert.match(source, /onClick: ev => \{ ev\.stopPropagation\(\); setActiveWhere\(activeWhere === e\.where/)
})
