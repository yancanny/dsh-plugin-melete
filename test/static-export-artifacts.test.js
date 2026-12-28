import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const clientSource = readFileSync(join(root, 'dist/client.js'), 'utf8')

function loadClientExports() {
  const marker = '    // ---------- 主面板 ----------'
  assert.ok(clientSource.includes(marker), 'client bundle marker missing')
  const patched = clientSource.replace(
    marker,
    '    return { renderKpStaticCardReact, clipMomentText, buildDomainPatternSvg, renderDomainDefCard, ShareDrawer };\n' + marker,
  )
  let modDef = null
  const fn = new Function('window', 'document', 'navigator', patched)
  const fakeWindow = {
    __ModuleLoader__: { load(def) { modDef = def } },
    addEventListener() {},
    removeEventListener() {},
    location: { href: 'http://localhost/' },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  }
  const fakeDoc = {
    body: { hasAttribute: () => false, getAttribute: () => null, appendChild() {} },
    documentElement: { getAttribute: () => null },
    getElementById: () => null,
    querySelector: () => null,
    createElement: tag => ({ tag, style: {}, setAttribute() {}, appendChild() {} }),
  }
  fn(fakeWindow, fakeDoc, { language: 'zh-CN', clipboard: {} })
  const React = {
    Component: class {},
    Fragment: Symbol('Fragment'),
    createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false) }),
    useState: init => [typeof init === 'function' ? init() : init, () => {}],
    useEffect() {},
    useRef: v => ({ current: v }),
    useMemo: fn2 => fn2(),
    useSyncExternalStore: (_, get) => get(),
  }
  return modDef.factory(id => (id === 'react' ? React : null))
}

function collectText(node) {
  if (node == null || node === false || node === true) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(collectText).join(' ')
  if (typeof node === 'object') {
    const html = node.props?.dangerouslySetInnerHTML?.__html || ''
    return [html, collectText(node.children)].filter(Boolean).join(' ')
  }
  return ''
}

test('all free-review artifact types render non-empty static content in renderKpStaticCardReact', () => {
  const { renderKpStaticCardReact } = loadClientExports()
  const samples = [
    { type: 'tasteProfile', heading: '底色', items: [{ label: '偏好', text: '先画草图', evidence: '先别改代码' }] },
    { type: 'selfPortrait', title: '侧影', body: '安静但有边界。', form: 'note' },
    { type: 'memo', title: '便签', body: '记得先核对再发。', sign: 'AI' },
    { type: 'stamp', text: '先锁门再放手', note: '原话印记', date: '2026.12' },
    { type: 'note', title: '短注', text: '一条完整观察。' },
    { type: 'mindmap', title: '导图', center: '主轴', nodes: [{ id: 'n1', label: '边界', detail: '先说禁区' }, { id: 'n2', label: '交付', detail: '看实测' }] },
    { type: 'modeMeter', title: '切换表', states: [{ label: '平时', meters: [{ label: '托管', valueLabel: '高', percent: 80 }], note: '整段交代' }, { label: '终稿', meters: [{ label: '亲审', valueLabel: '高', percent: 90 }], note: '亲自定调' }] },
    { type: 'miniMock', title: '对比', before: { label: '前' }, after: { label: '后', note: '挪回文末' } },
    { type: 'flipCard', title: '两面', front: { label: '表', text: '看着快' }, back: { label: '里', text: '容易返工' } },
    { type: 'spectrum', title: '光谱', leftLabel: '紧盯', rightLabel: '托管', marks: [{ pos: 75, label: '常态', detail: '整段放手' }] },
    { type: 'dotMatrix', title: '点阵', total: 20, active: [{ index: 3, label: '峰值', detail: '深夜收口' }] },
    { type: 'splitBar', title: '对分', left: { label: '人定', percent: 60, items: ['方向'] }, right: { label: 'AI 跑', items: ['初稿'] } },
    { type: 'pills', title: '习惯签', items: ['先划红线', '再整段放手'] },
    { type: 'timeline', title: '节点', items: [{ when: '10月', label: '转向', text: '开始集中收口' }] },
    { type: 'flow', title: '流程', nodes: [{ id: 'a', label: '起草', sub: '先出草图' }, { id: 'b', label: '核对', sub: '逐项验收' }], edges: [{ from: 'a', to: 'b', label: '过审' }] },
    { type: 'ingredients', title: '配料表', netLabel: '本期成分', items: [{ name: '边界声明', weight: 'main', note: '写在第一句', quote: '先别动旧目录' }], allergen: '含直白反馈' },
    { type: 'cutout', title: '剪裁', mode: 'punch', dropped: ['模板腔'], kept: '人话短句', reason: '去掉空洞形容词', quote: '像杂志一样' },
    { type: 'applause', title: '对照', userLine: '目录空了别硬编', aiLine: '好的我先列缺口', echoPart: '承认目录空', freshPart: '建议补文件清单', verdict: '先停下来问更好' },
    { type: 'credits', title: '演职表', rows: [{ role: '总编', name: '你', quote: '先看效果' }, { role: '校对', name: 'AI' }], coda: '待续' },
    { type: 'domino', title: '连锁反应', items: [{ label: '第一张', note: '没说范围' }, { label: '第二张', note: '误改旧稿' }, { label: '第三张', note: '回滚重写' }] },
    { type: 'volvelle', title: '同字异物', word: '快', senses: [{ context: '改代码', meaning: '少问多做', quote: '直接跑完', aiMisread: '跳过检查' }, { context: '写作', meaning: '直奔重点' }] },
    { type: 'echo', title: '跨轮回响', fromWhen: '09月', fromText: '先划边界', toWhen: '12月', toText: '依然先划边界', note: '一以贯之' },
    { type: 'erasurePoem', title: '拼贴诗', kept: ['方向先定', '细节慢慢磨'], sourceLines: ['方向先定下来，细节慢慢磨'], note: '摘自原话' },
    { type: 'weatherMap', title: '天气图', forecast: '先阴后晴', stations: [{ time: 'Q1', label: '试水', kind: 'rain', note: '多线探路' }, { time: 'Q3', label: '转晴', kind: 'clear', note: '主线聚拢' }] },
    { type: 'promiseLedger', title: '兑现账', items: [{ id: 1, claim: '补全双语日志', status: 'done', fromWhen: '11月', fromText: '说好补英文', toWhen: '12月', toText: '已逐仓核验' }] },
    { type: 'decisionMatrix', title: '权衡矩阵', options: ['方案A', '方案B'], rows: ['维护成本'], picked: 0, cells: [[{ text: '低' }, { text: '高' }]] },
    { type: 'evidenceIndex', title: '证据索引', claims: [{ text: '先画草图再改代码', refs: [1] }], sources: [{ id: 1, when: '12月', speaker: 'user', quote: '先出预览' }] },
    { type: 'circadianDial', title: '时段盘', hours: Array.from({ length: 24 }, (_, i) => (i === 23 ? 12 : 1)), spots: [{ hour: 23, label: '夜深收口', note: '集中改版' }] },
    { type: 'palimpsest', title: '叠稿', layers: [{ when: '初版', text: '先写功能' }, { when: '终版', text: '先画边界再写功能' }] },
    { type: 'marginNotes', title: '旁注', text: '别用侧栏，统一弹窗。', notes: [{ id: 1, span: '别用侧栏', tag: '交互偏好', text: '全局居中弹窗', alt: '也是为了窄屏一致性' }] },
    { type: 'customDiagram', title: '示意图', svg: '<svg viewBox="0 0 100 40"><text x="10" y="25">图示</text></svg>', caption: '自定义图说明' },
  ]
  for (const sample of samples) {
    const tree = renderKpStaticCardReact(sample, 'zh', 'k-' + sample.type, { showVerifiedSources: false })
    assert.ok(tree, `${sample.type} should render a React node`)
    const text = collectText(tree).replace(/\s+/g, ' ').trim()
    assert.ok(text.length >= 6, `${sample.type} rendered empty/too-short text: "${text}"`)
  }
})

test('share export visual regressions stay fixed (fonts, word-boundary clip, plaques, sigbar, domino, palette)', () => {
  const { clipMomentText, buildDomainPatternSvg } = loadClientExports()
  assert.doesNotMatch(clientSource, /eventTitle\.slice\(0,\s*isZh\s*\?\s*18/, 'eventTitle hard slice removed')
  assert.doesNotMatch(clientSource, /fontSize:\s*16,\s*opacity:\s*0\.7/, 'tasteProfile oversized fontSize 16 fixed')
  assert.match(clientSource, /\.pc-trait-card\s*\{[^}]*border:\s*1px solid transparent;/, '07 plaques are borderless equal-size')
  assert.doesNotMatch(clientSource, /pc-trait-pin/, '07 floating pins removed')
  assert.match(clientSource, /\.pc-sig-bar\s*>\s*span\s*\{[^}]*white-space:\s*nowrap;/, '04 sig-bar label prevents orphan wrap')
  assert.match(clientSource, /\.pc-domino-row\s*\{[^}]*minmax\(54px,\s*max-content\)/, '08 domino label column expands')
  assert.match(clientSource, /\.pc-domino-row b\s*\{[^}]*white-space:\s*nowrap;/, '08 domino label nowrap')
  assert.doesNotMatch(clientSource, /className:\s*'pc-palette'/, '08 empty palette color blocks removed')

  const enClipped = clipMomentText('three official sources stayed unverified after sandbox DNS failed completely', false, 40)
  assert.ok(enClipped.endsWith('…'), 'English clip adds ellipsis')
  assert.ok(!enClipped.endsWith('un…'), 'English clip breaks on word boundary, not mid-word')

  for (const fam of ['threshold', 'orbit', 'contour', 'lattice', 'ripple', 'mosaic', 'seal', 'bridge']) {
    const svg = buildDomainPatternSvg(fam, 'balanced', 4217, 'chinese')
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'), `pattern family ${fam} produces inline SVG`)
    assert.doesNotMatch(svg, /chinese|印加|seed/i, `pattern ${fam} contains zero civ/debug text`)
  }
})
