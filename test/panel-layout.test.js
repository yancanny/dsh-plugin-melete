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
runInNewContext(source.replace(marker, '    return { ReviewCards, Mirror, ObservationDetails, reviewCopy, buildShareData, buildShareFilename, AiLetterSurface, AiPresenceCorner, pickDeskGameClient, setUltraMethods };\n' + marker), { window, navigator: { language: 'en' } })
const { ReviewCards, Mirror, ObservationDetails, reviewCopy, buildShareData, buildShareFilename, AiLetterSurface, AiPresenceCorner, pickDeskGameClient, setUltraMethods } = module.factory(() => React)
setUltraMethods(JSON.parse(readFileSync(new URL('../lens/methods.json', import.meta.url), 'utf8')))

function nodes(parent) {
  if (!parent || typeof parent !== 'object') return []
  if (Array.isArray(parent)) return parent.flatMap(nodes)
  if (typeof parent.type === 'function' && ['AiLetterSurface', 'MemorySpaceView', 'AiPresenceCorner'].includes(parent.type.name)) {
    const prevState = hookState
    const prevIndex = hookIndex
    hookState = null
    hookIndex = 0
    try { return nodes(parent.type(parent.props || {})) }
    finally { hookState = prevState; hookIndex = prevIndex }
  }
  const slots = [parent.props?.leftWing, parent.props?.rightWing, parent.props?.centerFooter]
  return [parent, ...slots.flatMap(nodes), ...(parent.children || []).flatMap(nodes)]
}

function renderCollab(props) {
  const prevState = hookState
  const prevIndex = hookIndex
  hookState = []
  try {
    hookIndex = 0
    let tree = nodes(ReviewCards(props))
    const collabTab = tree.find(n => n.props?.id === 'mel-step-collab')
    if (collabTab?.props?.onClick) {
      collabTab.props.onClick()
      hookIndex = 0
      tree = nodes(ReviewCards(props))
    }
    return tree
  } finally {
    hookState = prevState
    hookIndex = prevIndex
  }
}

function render(count, modern = true) {
  const mirrors = Array.from({ length: count }, (_, index) => ({
    dimension: 'H' + (index % 5 + 1), title: 'Synthetic card', body: 'Synthetic **review** details.',
    judgment: 'Synthetic basis.', counterHypothesis: 'Synthetic alternative.',
    evidence: [{ quote: 'Synthetic citation', where: 'abcdef12 #1' }],
  }))
  return renderCollab({
    review: { meta: { id: 'synthetic', generation: modern ? { stages: 2 } : undefined }, mirrors },
    t: key => key, style: 'greek', lang: 'en',
  })
}

test('collaboration view keeps equal-width cards and caps the full walk at 12', () => {
  const cards = tree => tree.filter(node => node.props?.className?.startsWith('mel-cv-card'))
  assert.equal(cards(render(4)).length, 4)
  assert.equal(cards(render(5)).length, 5)
  assert.equal(cards(render(1)).length, 1)
  assert.ok(!cards(render(4)).some(node => String(node.props.className).includes('wide')))
  const many = render(14)
  assert.equal(cards(many).length, 12)
  assert.match(JSON.stringify(many), /2/)
})

test('review cards render directly without removed legacy-format wrapper', () => {
  const tree = nodes(ReviewCards({
    review: { meta: { id: 'cur-1', generation: { stages: 2 } }, mirrors: [{ dimension: 'H1.1', title: 'Clear scope', body: 'Stated limits first.', evidence: [{ quote: 'do not edit old dir', where: 'a #1' }] }] },
    t: key => key, style: 'greek', lang: 'zh',
  }))
  assert.ok(!tree.some(node => String(node.props?.className || '').includes('mel-legacy-notice')))
  assert.ok(tree.some(node => String(node.props?.className || '').includes('mel-stage')))
})

test('cards without right-rail content stay in one grid cell', () => {
  const mirrors = [0, 1, 2, 3].map(index => ({
    dimension: 'H' + (index % 5 + 1), title: 'Bare card ' + index, body: 'Synthetic body.',
    evidence: [{ quote: 'Synthetic citation', where: 'abcdef12 #1' }],
  }))
  const cards = renderCollab({
    review: { meta: { id: 'bare', generation: { stages: 2 } }, mirrors },
    t: key => key, style: 'greek', lang: 'en',
  }).filter(node => node.props?.className?.startsWith('mel-cv-card'))
  assert.equal(cards.length, 4)
  assert.ok(cards.every(node => node.props.className === 'mel-cv-card'))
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
  assert.equal(buildShareData({ ...review, self: [], mirrors: [] }, 'en').headline, 'Me and AI over this period')
  assert.equal(buildShareData({ ...review, self: [], mirrors: [] }, 'en').coverEpigraph, 'Private headline')
})

test('share moment tags use plain speech, privacy expand button stays nowrap, and 3-layer share strips redundant eventTitle', () => {
  assert.match(source, /H:\s*'当时你是这么说的'/)
  assert.match(source, /A:\s*'当时 AI 是这么做的'/)
  assert.match(source, /S:\s*'当时你是这么对外的'/)
  assert.match(source, /I:\s*'你当时这么写'/)
  assert.match(source, /\.mel-share-privacy-head button \{[^}]*white-space:\s*nowrap;[^}]*flex-shrink:\s*0;/)
  assert.match(source, /function shareCardDisplayBody\(c, showMomentLine\)/)
  assert.match(source, /function stripMomentPrefix\(text\)/)
})

test('self-portrait opens directly without wax seal, caps museum placards at 8, and opens analytical dossier modal', () => {
  const selfCards = Array.from({ length: 10 }, (_, i) => ({
    dimension: `I${(i % 6) + 1}.1`,
    eventTitle: `Event ${i}`,
    title: `Analytical card ${i}`,
    body: `Event ${i}\n\nCalm behavioral analysis ${i}.`,
    judgment: `Observed basis ${i}.`,
    counterHypothesis: `Alternative explanation ${i}.`,
    mechanism: `Cognitive mechanism ${i}.`,
    evidence: [{ quote: `Self quote ${i}`, where: `2026-12-0${(i % 9) + 1} · 会话 abcd1234 #${i + 1}` }],
  }))
  const props = {
    review: {
      meta: { id: 'portrait-direct-fixture', generation: { stages: 2 } },
      mirrors: [{ dimension: 'H1.1', title: 'Synthetic usage card' }],
      self: selfCards,
      portraitTraits: selfCards.map((c, i) => ({ slot: 'aura', badge: '', title: `Trait ${i}`, blurb: `Observed blurb ${i}.`, altRead: `Alt ${i}`, evidence: c.evidence })),
      question: 'Legacy overview question',
      chapterQuestions: { H: 'Synthetic usage question', I: 'Synthetic private question' },
    },
    t: key => key, style: 'greek', lang: 'zh',
  }
  const get = () => { hookIndex = 0; return nodes(ReviewCards(props)) }
  const tab = (tree, key) => tree.find(node => node.props?.id === 'mel-step-' + key)
  hookState = []
  try {
    const home = get()
    assert.match(JSON.stringify(home), /Synthetic usage question/)
    tab(home, 'portrait').props.onClick()
    const portrait = get()
    assert.equal(portrait.some(n => String(n.props?.className || '').includes('mel-envelope')), false)
    assert.doesNotMatch(JSON.stringify(portrait), /重新封上|点击启封/)
    const placards = portrait.filter(n => String(n.props?.className || '').startsWith('mel-placard'))
    assert.equal(placards.length, 8)
    const dossierCards = portrait.filter(n => n.props?.className === 'mel-pf-card')
    assert.equal(dossierCards.length, 10)
    assert.match(JSON.stringify(portrait), /Synthetic private question/)
    assert.doesNotMatch(JSON.stringify(portrait), /Synthetic usage question/)
    // Click a museum placard to reveal its quote & flip side
    placards[0].props.onClick()
    const afterPlacard = get()
    assert.match(JSON.stringify(afterPlacard), /原话依据/)
    // Click a bottom analytical card to open centered diagnostic modal
    afterPlacard.find(n => n.props?.className === 'mel-pf-card').props.onClick()
    const modalTree = get()
    assert.ok(modalTree.some(n => n.props?.className === 'mel-cv-dialog'))
    assert.match(JSON.stringify(modalTree), /Alternative explanation 0/)
    assert.match(JSON.stringify(modalTree), /医生诊断为准/)
    // Paper mode removed from sketch stand UI
    assert.doesNotMatch(source, /paper:\s*'宣纸'|mat-paper/)
  } finally { hookState = null; hookIndex = 0 }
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
      stats: { shareStats: { sessions: 20, activeDays: 12, longestStreak: 5, toolCalls: 99 } },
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

test('five UI refinements and plain-language overhaul stay wired without crescent borders', () => {
  // 04 Self-portrait: summary clue bars removed
  assert.doesNotMatch(source, /className: 'mel-pf-clues'|\.mel-pf-clues\b/)
  // 03 AI letter: margin note uses card styling & small close pill
  assert.match(source, /\.mel-lt-marg-close\b/)
  assert.equal((source.match(/className: 'mel-lt-marg-close'/g) || []).length, 2)
  assert.doesNotMatch(source.match(/\.mel-lt-marg\s*\{[^}]*\}/)?.[0] || '', /border-left/)
  // 02 Collab: 2-column numbered advice cards + soft question bar + modal enter animation
  assert.match(source, /\.mel-cv-quiet-grid\b/)
  assert.match(source, /\.mel-cv-qcard\b/)
  assert.match(source, /\.mel-cv-qbar\b/)
  assert.match(source, /@keyframes melCvDialogIn\b/)
  assert.doesNotMatch(source.match(/\.mel-cv-qcard\s*\{[^}]*\}/)?.[0] || '', /border-left|border-top/)
  assert.doesNotMatch(source.match(/\.mel-cv-qbar\s*\{[^}]*\}/)?.[0] || '', /border-left|border-top/)
  // New World: only 2 tabs (picked + library), no About/Explore, no from-mirror header
  assert.doesNotMatch(source, /function UltraDiscovery\b|function publicMethodRequest\b/)
  assert.doesNotMatch(source, /ultraFromMirror|ultraAboutTitle|ultraPara1\b|tabExplore|tabAbout|findMore/)
  assert.doesNotMatch(source, /来自这面镜子|关于这一页|延伸探索/)
  // Colophon participants folded in <details>
  assert.match(source, /className: 'mel-kp-colo-fold'/)
})

test('reading view keeps judgment in the side rail and hides mechanism until expanded', () => {
  const m = { title: '判断', body: '具体事件。\r\n\r\n随后发生了变化。', mechanism: '成因', ask: '查过了吗？', judgment: '依据', counterHypothesis: '其他解释', evidence: [{quote:'原话',where:'abc'}] }
  const props = { m, lang:'zh', modern:true, t:x=>x, style:'greek' }
  const leadText = JSON.stringify(Mirror({ ...props, position: 'lead' }))
  assert.ok(leadText.includes('依据'))
  assert.ok(leadText.includes('其他解释'))
  assert.doesNotMatch(leadText, /成因|查过了吗|原话|专业详情与出处/)
  const regularText = JSON.stringify(Mirror(props))
  assert.doesNotMatch(regularText, /其他解释/)
  const expanded = Mirror({ ...props, expanded: true, onClose() {} })
  const detail = nodes(expanded).find(n => n.type === ObservationDetails)
  assert.ok(detail)
  const text = JSON.stringify(nodes(ObservationDetails(detail.props)))
  for (const s of ['成因', '查过了吗', '原话']) assert.ok(text.includes(s), s)
  assert.ok(text.includes('mel-observation-more'))
  assert.ok(!nodes(Mirror({ ...props, position: 'lead' })).some(n => n.props?.className === 'mel-observation-foot'))
})

test('cards expand in place, keep stable IDs, and drop the mark/filter clutter', () => {
  hookState = []
  const review = { meta: { id: 'test', generation: { stages: 2 } }, mirrors: ['one', 'two', 'three'].map(title => ({
    title, dimension: 'H1', body: 'text', judgment: '依据', counterHypothesis: '解释',
  })) }
  const show = () => { hookIndex = 0; return nodes(ReviewCards({ review, lang: 'zh', style: 'greek', t: k => k })) }
  const cards = () => show().filter(node => node.props?.className?.startsWith('mel-cv-card'))
  try {
    const tab = show().find(n => n.props?.id === 'mel-step-collab')
    if (tab?.props?.onClick) tab.props.onClick()
    const first = cards()
    assert.equal(first.length, 3)
    first[1].props.onClick({})
    const opened = show()
    assert.ok(opened.some(node => node.props?.className === 'mel-cv-dialog'))
    assert.match(JSON.stringify(opened), /two/)
    assert.doesNotMatch(JSON.stringify(opened), /解释|另一种可能|待核对|专业详情与出处/)
    opened.find(node => node.props?.className === 'mel-cv-dialog').props.onClick({ stopPropagation() {} })
    const dialog = show().find(node => node.props?.className === 'mel-cv-mask')
    dialog.props.onClick()
    assert.equal(show().some(node => node.props?.className === 'mel-cv-dialog'), false)
    assert.doesNotMatch(JSON.stringify(review), /marked|待核对/)
  } finally { hookState = null; hookIndex = 0 }
})

test('quote shortcuts promote one exact citation without changing stored evidence or guessing', () => {
 const m={title:'City',body:'图片写着「泗县加油」，不是「未知内容」。',highlight:'图片写着「泗县加油」', evidence:[{where:'a',quote:'报告完成。'},{where:'b',quote:'图上印着泗县加油。'}]}
 let focusWhere
 const props={m,t:k=>k,lang:'zh',modern:true,style:'greek',copy:reviewCopy('zh'),onEvidence:(card,where)=>{assert.equal(card,m);focusWhere=where}}
 const shortcuts=()=>nodes(Mirror(props)).filter(n=>n.props?.className?.startsWith('mel-cite-link'))
 assert.equal(shortcuts().length,1)
 shortcuts()[0].props.onClick()
 assert.equal(focusWhere,'b')
 const drawerHolder=nodes(Mirror({...props,expanded:true,focusWhere})).find(n=>n.type===ObservationDetails)
 const drawer=nodes(ObservationDetails(drawerHolder.props))
 assert.ok(JSON.stringify(drawer.find(n=>n.props?.className==='mel-quote mel-cited')).includes('泗县加油'))
 assert.equal(m.evidence[0].where,'a')
 m.evidence[0].quote='同样提到泗县加油。'
 assert.equal(shortcuts().length,0)
})

test('context button opens the passage for the evidence whose button was clicked', () => {
  hookState = []; hookIndex = 0
  const m = { title: '判断', body: '事件。', evidence: [{ where: '报告 · #1', quote: '原话' }] }
  const props = { m, t: k => k, lang: 'zh', modern: true, style: 'greek', reportId: 'r' }
  try {
    let tree = nodes(ObservationDetails(props))
    let btn = tree.find(n => String(n.props?.className || '').includes('mel-context-btn'))
    assert.ok(btn)
    btn.props.onClick({ stopPropagation() {} })
    hookIndex = 0
    tree = nodes(ObservationDetails(props))
    btn = tree.find(n => String(n.props?.className || '').includes('mel-context-btn'))
    assert.equal(btn.props['aria-expanded'], true)
    assert.ok(tree.some(n => n.props?.targetWhere === '报告 · #1'))
  } finally { hookState = null; hookIndex = 0 }
})

test('released citation links keep their base CSS and the cross-card pager is gone', () => {
  assert.match(source, /\.mel-cite-link \{/)
  assert.doesNotMatch(source, /mel-evidence-pager|aria-keyshortcuts': 'Arrow(?:Left|Right)/)
  assert.match(source, /onClick: ev => \{ ev\.stopPropagation\(\); setActiveWhere\(activeWhere === e\.where/)
})

test('an empty dedicated share caption does not copy a quote from the reader prelude',()=>{
 const review={meta:{generation:{stages:2},publicShareCover:true},title:'Report',prelude:'A short private phrase.',shareCoverNote:'',mirrors:[]}
 for(const concise of [true,false]){
  assert.doesNotMatch(JSON.stringify(buildShareData(review,'en',{}, {concise})),/A short private phrase/)
  const deliberate=buildShareData({...review,shareCoverNote:'Public cover.'},'en',{}, {concise})
  assert.match(JSON.stringify(deliberate),/Public cover/)
 }
})

test('dual titles reach the card and concise share body keeps the event sentence first', () => {
  const eventTitle = '把编码交给 AI，把选题留给自己'
  const title = '高审慎、高自主的掌舵型协作者'
  const body = eventTitle + '\n\n你保留方向，只把可验证的执行交出去。'
  const m = { dimension: 'H1.1', eventTitle, title, body, evidence: [{ quote: '原话', where: 'a #1' }] }
  const rendered = nodes(Mirror({ m, t: k => k, lang: 'zh', style: 'greek', modern: true, copy: reviewCopy('zh'), onEvidence() {} }))
  assert.ok(rendered.some(n => n.type === 'h2' && JSON.stringify(n.children).includes(title)))
  assert.equal(rendered.filter(n => n.props?.className === 'mel-body').length, 2)
  const share = buildShareData({ meta: { generation: { stages: 2 } }, mirrors: [m] }, 'zh', {}, { concise: true })
  assert.equal(share.hCards[0].eventTitle, eventTitle)
  assert.equal(share.hCards[0].title, title)
  assert.ok(share.hCards[0].body.startsWith(eventTitle + '\n\n'))
  assert.equal(share.hCards[0].body.split(eventTitle).length - 1, 1, 'concise share body must not duplicate eventTitle')
  assert.ok(share.hCards[0].body.includes('你保留方向'))
  const shareFull = buildShareData({ meta: { generation: { stages: 2 } }, mirrors: [m] }, 'zh', {}, { concise: false })
  assert.equal(shareFull.hCards[0].body.split(eventTitle).length - 1, 1, 'full share body must not duplicate eventTitle')
  assert.ok(shareFull.hCards[0].body.startsWith(eventTitle + '\n\n'))
})

test('completion icons, compact home setup, and the method how-to block are present', () => {
  assert.match(source, /mel-stage-icon/)
  assert.match(source, /item\.state === 'done' \? '✓'/)
  assert.match(source, /mel-home-setup' \+ \(showAdv \? ' is-open' : ''\)/)
  assert.match(source, /mel-ultra-howto/)
  assert.match(source, /mel-ultra-example/)
  assert.doesNotMatch(source, /试一次的投入|Effort for one try/)
})

test('expanded details no longer navigate to another card with buttons or arrow keys', () => {
 for(const lang of ['zh','en','ko','ja','pt','ru','de','fr','es']){
  const tree=nodes(ObservationDetails({m:{title:'A'},copy:reviewCopy(lang),t:k=>k,lang}))
  assert.doesNotMatch(JSON.stringify(tree),/上一张|下一张|Previous|Next|Next|Next/)
  assert.ok(!tree.some(n=>n.props?.['aria-keyshortcuts']))
  assert.doesNotThrow(()=>tree.find(n=>n.props?.className==='mel-observation-more').props.onKeyDown({key:'ArrowRight',stopPropagation(){},preventDefault(){}}))
 }
})

test('AI letter tab supports invite state and rich semi-open stationery with marginalia, while Scheme B labels stay intact', () => {
  const inviteProps = {
    review: { meta: { id: 'lt-invite', generation: { stages: 2 } }, mirrors: [{ dimension: 'H1.1', title: 'Public card' }] },
    t: key => key, style: 'greek', lang: 'zh',
  }
  hookState = []
  try {
    hookIndex = 0
    const home = nodes(ReviewCards(inviteProps))
    home.find(n => n.props?.id === 'mel-step-letter').props.onClick()
    hookIndex = 0
    const invite = nodes(ReviewCards(inviteProps))
    assert.ok(invite.some(n => n.props?.className === 'mel-lt-invite'))
    assert.match(JSON.stringify(invite), /写这期 AI 的信/)
  } finally { hookState = null; hookIndex = 0 }

  const letterProps = {
    review: {
      meta: { id: 'lt-rich', generation: { stages: 2 } },
      mirrors: [{ dimension: 'H1.1', title: 'Public card' }],
      aiLetter: {
        title: '收工后的几句真话',
        toneTag: '坦白局',
        dateLine: '2026 年冬',
        salutation: '见字如面，',
        blocks: [
          { kind: 'p', text: '你每次说先别动的时候，其实是在替后面省返工。' },
          { kind: 'aside', text: '顺便说一句，我差点又自作主张了。' },
        ],
        highlights: [{ phrase: '先别动', quote: '先别动旧目录，只改这一处。', where: '2026-12-20 · 会话 abcd1234 #2', alt: '也可能是想先看最小改动' }],
        signoff: '你的读档搭档',
        ps: '下次还这么配合挺好。',
        closingQuestion: '哪些事你其实更想早点放手？',
        colophon: { displayName: 'Test Writer', modelId: 'test-writer-1', writerRole: 'reviewer-only', generatedAt: '2026-12-23' },
      },
    },
    t: key => key, style: 'greek', lang: 'zh',
  }
  hookState = []
  try {
    hookIndex = 0
    const home = nodes(ReviewCards(letterProps))
    home.find(n => n.props?.id === 'mel-step-letter').props.onClick()
    hookIndex = 0
    const view = nodes(ReviewCards(letterProps))
    assert.ok(view.some(n => n.props?.className === 'mel-lt-sheet'))
    const hlBtn = view.find(n => String(n.props?.className || '').startsWith('mel-lt-hl'))
    assert.ok(hlBtn)
    hlBtn.props.onClick()
    hookIndex = 0
    const opened = nodes(ReviewCards(letterProps))
    assert.match(JSON.stringify(opened), /先别动旧目录，只改这一处/)
    assert.match(JSON.stringify(opened), /也可能是想先看最小改动/)
    assert.match(JSON.stringify(opened), /读档搭档（仅参与复盘）/)
  } finally { hookState = null; hookIndex = 0 }

  const expectPair = (dim, polarity, jLabel, cLabel) => {
    const m = { dimension: dim, polarity, title: 'T', body: 'B', judgment: 'J', counterHypothesis: 'C', evidence: [{ quote: 'Q', where: 'a #1' }] }
    const rendered = nodes(Mirror({ m, t: k => k, lang: 'zh', style: 'greek', modern: true, position: 'lead', reviewerModel: 'test-model' }))
    const headings = rendered.filter(n => n.type === 'h3').map(n => n.children[0])
    assert.ok(headings.includes(jLabel), `expected ${jLabel} in ${headings}`)
    assert.ok(headings.includes(cLabel), `expected ${cLabel} in ${headings}`)
    assert.doesNotMatch(JSON.stringify(rendered), /本次由 test-model/)
  }
  expectPair('H1.1', '', '从哪看出来的', '换个角度看')
  expectPair('A1.1', 'critical', '为什么这么看', '替它辩一句')
  expectPair('A2.2', 'positive', '为什么这么看', '也别急着夸')
  expectPair('S2.1', '', '依据在哪', '另一种可能')
  expectPair('I1.1', '', '为什么这么说', '也可能只是')

  const expandedA = ObservationDetails({
    m: { dimension: 'A1.1', title: 'T', evidence: [{ quote: 'Q', where: 'a #1' }] },
    copy: reviewCopy('zh'), t: k => k, lang: 'zh', reviewerModel: 'test-model',
  })
  assert.match(JSON.stringify(expandedA), /本次由 test-model 回看历史记录/)
})

test('all-findings view caps at 12 cards and can reveal the rest without a full-width bar', () => {
  hookState = []
  const mirrors = Array.from({ length: 14 }, (_, i) => ({
    dimension: 'H1.1', title: 'Card ' + i, body: 'Body ' + i, shareLine: 'Line ' + i,
    judgment: 'J', counterHypothesis: 'C',
  }))
  const props = { review: { meta: { id: 'cap-test', generation: { stages: 2 } }, mirrors }, t: k => k, style: 'greek', lang: 'zh' }
  const renderNow = () => { hookIndex = 0; return nodes(ReviewCards(props)) }
  const count = tree => tree.filter(n => n.props?.className?.startsWith('mel-cv-card')).length
  try {
    let tree = renderNow()
    const tab = tree.find(n => n.props?.id === 'mel-step-collab')
    if (tab?.props?.onClick) { tab.props.onClick(); tree = renderNow() }
    assert.equal(count(tree), 12)
    const more = tree.find(n => n.props?.className === 'mel-cv-more')
    assert.match(JSON.stringify(more.children), /2/)
    more.props.onClick()
    tree = renderNow()
    assert.equal(count(tree), 14)
    assert.doesNotMatch(JSON.stringify(tree), /mel-cv-wide|通栏/)
  } finally { hookState = null; hookIndex = 0 }
})

test('kaleidoscope CSS uses border-box without height:100% overflow and Grid-stacks flip faces', () => {
  assert.match(source, /\.mel-kp-root,\s*\.mel-kp-root \*/)
  assert.match(source, /box-sizing:\s*border-box/)
  assert.doesNotMatch(source, /\.mel-kp-grid > \.mel-kp-card \{[^}]*height:\s*100%/)
  assert.match(source, /\.mel-kp-flip-in \{[^}]*display:\s*grid/)
  assert.match(source, /\.mel-kp-face \{[^}]*grid-area:\s*1 \/ 1/)
})

test('AiLetterSurface keeps margin notes & quiet 2x2 gifts coexisting, highlights gifts warmly, and omits extra labels', () => {
  const goodSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="22" fill="none" stroke="currentColor" stroke-width="2"/><line x1="40" y1="18" x2="40" y2="62" stroke="currentColor" stroke-width="2"/></svg>'
  let aiSeed = 'seed-0'
  for (let i = 0; i < 200; i += 1) {
    if (pickDeskGameClient('ui-ai-' + i).source === 'ai') { aiSeed = 'ui-ai-' + i; break }
  }
  const letterReview = {
    meta: { id: aiSeed, generation: { stages: 2 } },
    aiLetter: {
      scope: 'full',
      title: '给你的短笺',
      blocks: [{ kind: 'p', text: '你先锁住旧目录，然后在夜里慢慢把线收拢。' }],
      highlights: [{ phrase: '先锁住旧目录', quote: '先锁住旧目录', where: '2026-12-20 #1', alt: '防误伤' }],
      gifts: [
        { name: '铜锁', why: '留给稳住边界的习惯。', quotePhrase: '慢慢把线收拢', svg: goodSvg },
        { name: '坏图', why: '应该被客户端再次拦截', quotePhrase: '先锁住', svg: '<svg viewBox="0 0 80 80"><script>1</script><circle cx="20" cy="20" r="5"/><line x1="1" y1="1" x2="4" y2="4"/></svg>' },
      ],
      deskGame: { title: '小拨片', hint: '点一下', html: '<button id="b">拨</button>' },
    },
  }
  hookState = []
  try {
    const renderLetter = () => {
      hookIndex = 0
      return nodes(AiLetterSurface({
        review: letterReview,
        groups: { H: [1], A: [], S: [], I: [] },
        lang: 'zh',
        onCopy: () => {},
        copiedKey: '',
        letterState: { busy: false, error: false },
        letterScope: 'full',
        onLetterScope: () => {},
        onWriteLetter: () => {},
        activeHl: -1,
        onPickHl: () => {},
      }))
    }
    let tree = renderLetter()
    const json = JSON.stringify(tree)
    assert.doesNotMatch(json, /MARGIN · GIFTS FROM AI|件小礼|涂鸦|换一个/)
    assert.ok(tree.some(n => String(n.props?.className || '').includes('mel-lt-hl')))
    const rail = tree.find(n => n.props?.className === 'mel-lt-rail')
    const giftBtns = nodes(rail).filter(n => n.type === 'button' && String(n.props?.className || '').includes('mel-lt-gift'))
    assert.equal(giftBtns.length, 1, 'unsafe SVG gift must be dropped silently in rail')

    // Click gift -> reveals "AI 给你的礼物 · 铜锁" AND lights up matching phrase warmly
    giftBtns[0].props.onClick()
    tree = renderLetter()
    assert.match(JSON.stringify(tree), /AI 给你的礼物 · 铜锁/)
    assert.ok(tree.some(n => n.type === 'mark' && String(n.props?.className || '').includes('mel-lt-gift-hl is-on')))

    // Sandboxed iframe for 25% AI micro-game (strictly no allow-same-origin)
    const iframe = tree.find(n => n.type === 'iframe')
    assert.ok(iframe)
    assert.equal(iframe.props.sandbox, 'allow-scripts')
    assert.doesNotMatch(iframe.props.sandbox, /allow-same-origin/)
    assert.match(iframe.props.srcDoc, /default-src 'none'/)
  } finally {
    hookState = null
    hookIndex = 0
  }

  // Built-in ttt fallback: cursor rests outside top-right corner, only Reset button shown
  let tttSeed = 'ttt-0'
  for (let i = 0; i < 200; i += 1) {
    const a = pickDeskGameClient('ui-ttt-' + i)
    if (a.source === 'builtin' && a.builtin === 'ttt') { tttSeed = 'ui-ttt-' + i; break }
  }
  const tttTree = nodes(AiPresenceCorner({ lang: 'zh', activeHl: -1, modelLabel: 'DSH', seed: tttSeed, customGame: null }))
  const cursor = tttTree.find(n => n.props?.className === 'mel-desk-cursor')
  assert.equal(cursor.props.style.transform, 'translate(196px, 2px)')
  const tools = tttTree.filter(n => n.props?.className === 'mel-desk-pet-tools')[0]
  assert.equal(tools.children.length, 1)
  assert.match(JSON.stringify(tools), /重置/)
})

test('ReviewCards fills odd 2-column slots with zero-extra-token special cards (rule / contrast / pending)', () => {
  const review = {
    meta: { id: 'fill-test', generation: { stages: 2 } },
    mirrors: [
      { dimension: 'H1.1', title: '前置禁区', body: '先锁目录再放手。', evidence: [{ quote: '先别动旧目录', where: 'a #1' }, { quote: '不要删', where: 'a #2' }] },
      { dimension: 'H2.1', title: '先要草图', body: '没想好先看草图。', evidence: [{ quote: '先画草图', where: 'b #1' }] },
      { dimension: 'H3.1', title: '查硬数字', body: '要实测。', evidence: [{ quote: '实测一下', where: 'c #1' }] },
    ],
    ai_side: {
      mirrors: [
        { dimension: 'A1.1', polarity: 'critical', title: '越界', eventTitle: '目录空仍硬写', judgment: '材料空仍交稿', counterHypothesis: '也算样本稿', body: '越界了。', evidence: [{ quote: 'q', where: 'a #1' }] },
      ],
    },
    society: [
      { dimension: 'S1.1', title: '给上游提 Issue', eventTitle: '草稿 Issue', body: '准备提交 Issue 草稿。', evidence: [{ quote: 'Issue', where: 's #1' }] },
    ],
  }
  const tree = renderCollab({ review, t: k => k, style: 'greek', lang: 'zh' })
  assert.ok(tree.some(n => String(n.props?.className || '').includes('mel-cv-card') && String(n.props?.className || '').includes('sp-rule') && String(n.props?.className || '').includes('is-band')), 'H odd slot fills with full-width rule band')
  assert.ok(tree.some(n => String(n.props?.className || '').includes('mel-cv-card') && String(n.props?.className || '').includes('sp-contrast') && String(n.props?.className || '').includes('is-band')), 'A odd slot fills with full-width contrast band')
  assert.ok(tree.some(n => String(n.props?.className || '').includes('mel-cv-card') && String(n.props?.className || '').includes('sp-pending') && String(n.props?.className || '').includes('is-band')), 'S odd slot fills with full-width pending band')
})

test('domainProfiles renders trio mini cards in ALL view, single full card, long archetype scaling, and zero debug/civ text', () => {
  const review = {
    meta: { id: 'dp-test', generation: { stages: 2 } },
    domainProfiles: {
      H: { archetype: '前置守门人', code: '先闸后放', tagline: '方向和禁区写在第一句。', traits: ['先划红线'], axes: [{ left: '步步盯', right: '整段放', place: 'mid-right' }], pattern: { family: 'threshold', density: 'balanced', seed: 4217 } },
      A: { archetype: '碰墙会认错但顺手容易写满的勤快派', code: '肯认但手快', tagline: '遇阻会报缺口。', traits: ['遇阻绕路'], axes: [{ left: '硬扛', right: '认账', place: 'mid-right' }], pattern: { family: 'ripple', density: 'airy', seed: 8821 } },
      S: { archetype: '原声校样人', code: '留人味', tagline: '出门像自己说话。', traits: ['读者视角'], axes: [], pattern: { family: 'bridge', density: 'rich', seed: 9103 } },
    },
    mirrors: [{ dimension: 'H1.1', title: '先锁边界', body: '改动前限定范围。', gain: '少返工', cost: '多写一句', shareMoment: '先别改代码', evidence: [{ quote: '先别改代码', where: 'a #1' }] }],
    ai_side: { mirrors: [{ dimension: 'A1.1', polarity: 'mixed', title: '诚实补位', body: '说明空目录。', evidence: [{ quote: '目录为空', where: 'b #1' }] }] },
    society: [{ dimension: 'S1.1', title: '亲手审标题', body: '改成个人经验。', evidence: [{ quote: '改标题', where: 'c #1' }] }],
  }
  const allTree = renderCollab({ review, t: k => k, style: 'inca', lang: 'zh' })
  const miniCards = allTree.filter(n => n.props?.['data-domain-profile'] && String(n.props?.className || '').includes('is-mini'))
  assert.equal(miniCards.length, 3, 'ALL view displays 3 clickable mini definition cards')
  const json = JSON.stringify(miniCards)
  assert.doesNotMatch(json, /seed\s*#|纹样：|· 印加|inca/i, 'definition cards never expose civilization label or seed debug line')
  assert.match(json, /is-long/, 'long archetype applies elastic scaling class')
})

test('default step lands on Memory Space when memory data exists, and drawers/scraps open modal details', () => {
  const review = {
    meta: { id: 'mem-default-test', generation: { stages: 2 } },
    memory: {
      headline: '这一段记忆',
      threads: [{ id: 'th-1', title: '主线一', status: 'active', summary: '背景', beats: [] }],
      drawers: [{ id: 'dr-1', title: '支线一', status: 'done', summary: '支线摘要', evidence: [{ quote: '支线原话', where: 'a #1' }] }],
      scraps: [{ id: 'sc-1', title: '碎片一', kind: 'spark', note: '碎片说明', evidence: [{ quote: '碎片原话', where: 'b #1' }] }],
    },
    mirrors: [{ dimension: 'H1.1', title: '普通协作卡', body: '正文', evidence: [{ quote: 'q', where: 'c #1' }] }],
  }
  const tree = nodes(ReviewCards({ review, t: k => k, style: 'greek', lang: 'zh' }))
  assert.ok(tree.some(n => n.props?.className?.includes('mel-mem-hero')), 'default landing view renders Memory Space')
  assert.ok(tree.some(n => n.type === 'button' && String(n.props?.className).includes('mel-mem-drawer-btn')), 'drawer is a clickable card button')
  assert.ok(tree.some(n => n.type === 'button' && String(n.props?.className).includes('mel-mem-scrap-btn')), 'scrap is a clickable card button')
  assert.doesNotMatch(source, /\.mel-mem-thread\s*\{[^}]*border-left:\s*3px/)
  assert.doesNotMatch(source, /\.mel-mem-hero\s*\{[^}]*border-top:\s*3px/)
  assert.doesNotMatch(source, /\.mel-lt-sheet\s*\{[^}]*border-top:\s*3px/)
})

test('New World uses theme-adaptive 4-tab layout, 6-per-page paging, steps/highlights pipeline, and 09 group paging', () => {
  assert.doesNotMatch(source, /data-melete-ultra="fixed-dark"/)
  assert.doesNotMatch(source, /swapMethod/)
  assert.match(source, /\.mel-ultra-root\s*\{[^}]*overflow:\s*visible/)
  assert.match(source, /const PAGE_SIZE = 6/)
  assert.match(source, /mel-ultra-sec-tabs/)
  assert.match(source, /mel-ultra-pager/)
  assert.match(source, /mel-ultra-backtop/)
  assert.match(source, /mel-sh-pager/)

  const share = buildShareData({
    meta: { generation: { stages: 2 } },
    mirrors: [{ dimension: 'H1.1', title: '先锁边界', body: '改动前限定范围。', evidence: [{ quote: '先别改', where: 'a #1' }] }],
    methodIdeas: [{
      name: '个人资料底稿', kind: 'workflow', why: '集中维护固定事实。',
      try: '请对 AI 说：整理成一页资料卡。', effect: '少查一轮原件。',
      steps: ['提供原件', '整理成资料卡', '改稿统一引用'],
    }],
  }, 'zh', {})
  assert.equal(share.methodPool[0].title, '个人资料底稿')
  assert.equal(share.methodPool[0].cardMode, 'flow')
  assert.deepEqual(share.methodPool[0].steps, ['提供原件', '整理成资料卡', '改稿统一引用'])
  assert.equal(share.methodPool[0].effect, '少查一轮原件。')
  const libWithSteps = share.methodPool.find(m => m.id !== 'ai-idea-0' && Array.isArray(m.steps) && m.steps.length >= 2)
  assert.ok(libWithSteps, 'built-in ULTRA_METHODS should populate localized steps in zh')
})

test('domain definition card CSS rules and high-specificity history select override stay intact', () => {
  for (const cls of ['mel-def-trio', 'mel-def-card', 'mel-def-pat', 'mel-def-inner', 'mel-def-kicker', 'mel-def-dot', 'mel-def-head', 'mel-def-title', 'mel-def-code', 'mel-def-tagline', 'mel-def-traits', 'mel-def-trait', 'mel-def-axes', 'mel-def-axis', 'mel-def-track', 'mel-def-lbl', 'mel-def-mini-foot']) {
    assert.ok(new RegExp(`\\.${cls}\\b[^\\n]*\\{`).test(source), `missing CSS rule for .${cls}`)
  }
  assert.match(source, /\.mel-def-card\.is-mini\s*\{/)
  assert.match(source, /\.mel \.mel-history-select\s*\{[^}]*padding:\s*0 10px;/)
  assert.match(source, /\.mel \.mel-year-select\s*\{/)
})

test('cover merges into Memory Space opening card with divider and hides on collab, letter, portrait, and free tabs', () => {
  const review = {
    meta: { id: 'merged-cover-test', rangeKind: 'year', range: '2026-01-01 ~ 2026-12-30', generation: { stages: 2 }, intention: '少装插件多留草稿' },
    title: '先不装，文件留着',
    prelude: '这里是可折叠的总评正文。',
    question: '下一回你想守住哪一句？',
    memory: {
      headline: '秋冬三条线落地',
      lead: '九月的短试跑之后，重心落到三条主线。',
      threads: [{ id: 'th-1', title: '主线一', status: 'active', summary: '背景', beats: [] }],
    },
    mirrors: [{ dimension: 'H1.1', title: '普通协作卡', body: '正文', evidence: [{ quote: 'q', where: 'c #1' }] }],
    freeReview: { title: '万花筒标题', cards: [{ type: 'note', title: '自由卡', text: '一段足够长的自由复盘卡片正文。' }] },
  }
  const renderTab = (tabId) => {
    hookState = []
    try {
      hookIndex = 0
      let tree = nodes(ReviewCards({ review, t: k => k, style: 'greek', lang: 'zh' }))
      if (tabId) {
        const btn = tree.find(n => n.props?.id === tabId)
        if (btn?.props?.onClick) {
          btn.props.onClick()
          hookIndex = 0
          tree = nodes(ReviewCards({ review, t: k => k, style: 'greek', lang: 'zh' }))
        }
      }
      return tree
    } finally { hookState = null; hookIndex = 0 }
  }
  // 01 Memory Space: merged hero card with divider, collapsed prelude by default, click top half toggles prelude
  const memTree = renderTab(null)
  const merged = memTree.find(n => String(n.props?.className || '').includes('mel-mem-hero is-merged'))
  assert.ok(merged, 'Memory Space uses merged opening hero card')
  assert.ok(memTree.some(n => String(n.props?.className || '').includes('mel-mem-cover-part has-prelude')))
  assert.ok(memTree.some(n => String(n.props?.className || '').includes('mel-mem-sub-part has-divider')))
  assert.ok(!memTree.some(n => String(n.props?.className || '').includes('mel-prelude-open')), 'prelude starts collapsed')
  // Toggle prelude open on cover part click
  hookState = []
  try {
    hookIndex = 0
    let t1 = nodes(ReviewCards({ review, t: k => k, style: 'greek', lang: 'zh' }))
    const coverBtn = t1.find(n => String(n.props?.className || '').includes('mel-mem-cover-part'))
    coverBtn.props.onClick({ target: { closest: () => null } })
    hookIndex = 0
    t1 = nodes(ReviewCards({ review, t: k => k, style: 'greek', lang: 'zh' }))
    assert.ok(t1.some(n => String(n.props?.className || '').includes('mel-prelude-open')), 'clicking cover part toggles prelude')
  } finally { hookState = null; hookIndex = 0 }
  // 02 Collab and 05 Free: NO cover rendered
  const collabTree = renderTab('mel-step-collab')
  assert.ok(!collabTree.some(n => String(n.props?.className || '').includes('mel-cover-v2') || String(n.props?.className || '').includes('mel-mem-cover-part')), 'collab hides cover')
  const freeTree = renderTab('mel-step-free')
  assert.ok(!freeTree.some(n => String(n.props?.className || '').includes('mel-cover-v2') || String(n.props?.className || '').includes('mel-mem-cover-part')), 'free hides cover')
  // Empty memory on Memory Space: keeps cover top half without orphan divider
  const noMemReview = { ...review, memory: undefined }
  hookState = []
  try {
    hookIndex = 0
    const nmTree = nodes(ReviewCards({ review: noMemReview, t: k => k, style: 'greek', lang: 'zh' }))
    // Even if default lands on collab without memory, cover is hidden there; confirm merged divider rule stays intact in CSS
    assert.ok(!nmTree.some(n => String(n.props?.className || '').includes('mel-mem-sub-part has-divider')))
    assert.ok(!nmTree.some(n => String(n.props?.className || '').includes('mel-cover-v2')))
  } finally { hookState = null; hookIndex = 0 }
  // Also assert MemorySpaceView empty branch with coverHeader renders no divider
  assert.match(source, /if \(!mem\)\s*\{\s*if \(coverHeader\)\s*\{\s*return h\('section', \{ className: 'mel-mem-hero is-merged' \}, coverHeader\)/)
})

test('buildShareData reads meta.stats.shareStats.projects without throwing when meta.shareStats is absent', () => {
  const review = {
    meta: {
      id: 'share-stats-proj-test',
      generation: { stages: 2 },
      stats: { sessions: 3, shareStats: { projects: ['AlphaProj', 'BetaProj'] } },
    },
    title: 'AlphaProj review',
    mirrors: [{ dimension: 'H1.1', title: 'Worked on AlphaProj', body: 'Reviewed BetaProj carefully.', evidence: [{ quote: 'q', where: 'c #1' }] }],
  }
  const data = buildShareData(review, 'en', {}, { hideProjects: true })
  assert.equal(data.projectCount, 2)
  assert.doesNotMatch(data.hCards[0].title, /AlphaProj/)
  assert.doesNotMatch(data.hCards[0].body, /BetaProj/)
})
