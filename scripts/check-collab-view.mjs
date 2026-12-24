// Headless check for the collaboration review. Uses the real dist/client.js.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const source = readFileSync(join(root, 'dist/client.js'), 'utf8')
const marker = '    // ---------- 主面板 ----------'
const cssMatch = source.match(/const CSS = `([\s\S]*?)`;\n\n    function ensureStyle/)
if (!cssMatch || !source.includes(marker)) throw new Error('client bundle markers missing')
const patched = source.replace(marker, '    return { ReviewCards };\n' + marker)
const dir = await mkdtemp(join(tmpdir(), 'melete-collab-'))
const clientPath = join(dir, 'client.js')
const pagePath = join(dir, 'index.html')
await writeFile(clientPath, patched)
await writeFile(pagePath, pageHtml(cssMatch[1]))

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const profile = join(dir, 'profile')
const chrome = spawn(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--remote-debugging-port=0',
  `--user-data-dir=${profile}`,
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] })
const wsUrl = await new Promise((resolve, reject) => {
  let buf = ''
  const timer = setTimeout(() => reject(new Error('chrome did not open a debugging port')), 15000)
  chrome.stderr.on('data', chunk => {
    buf += chunk
    const found = buf.match(/DevTools listening on (ws:\/\/\S+)/)
    if (found) { clearTimeout(timer); resolve(found[1]) }
  })
  chrome.on('exit', code => reject(new Error('chrome exited ' + code + '\n' + buf)))
})

try {
  const port = new URL(wsUrl).port
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json())
  const page = targets.find(target => target.type === 'page')
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve)
    socket.addEventListener('error', reject)
  })
  let seq = 0
  const waiters = new Map()
  const events = []
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data)
    if (message.id && waiters.has(message.id)) {
      waiters.get(message.id)(message)
      waiters.delete(message.id)
    } else if (message.method) events.push(message)
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq
    waiters.set(id, resolve)
    socket.send(JSON.stringify({ id, method, params }))
    setTimeout(() => {
      if (waiters.has(id)) { waiters.delete(id); reject(new Error('timeout ' + method)) }
    }, 20000)
  })
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Page.navigate', { url: 'file://' + pagePath })
  await new Promise(resolve => setTimeout(resolve, 400))
  const probe = await send('Runtime.evaluate', {
    expression: 'JSON.stringify({ hasRun: typeof window.__run, errors: window.__errors, def: typeof window.__DEF })',
    returnByValue: true,
  })
  console.error('probe', probe.result?.value || JSON.stringify(probe.exceptionDetails || probe))
  const report = await send('Runtime.evaluate', {
    expression: 'window.__run()',
    awaitPromise: true,
    returnByValue: true,
  })
  console.error('report-keys', Object.keys(report), JSON.stringify(report.error || report.result || {}).slice(0, 1500))
  if (report.result?.subtype === 'error' || report.exceptionDetails) {
    console.error(JSON.stringify(report.exceptionDetails || report.result, null, 2).slice(0, 4000))
    process.exitCode = 1
  } else {
    const value = report.result?.result?.value ?? report.result?.value
    console.log(JSON.stringify(value, null, 2))
    if (!value?.ok) process.exitCode = 1
  }
  const exceptions = events.filter(event => event.method === 'Runtime.exceptionThrown')
  if (exceptions.length) {
    console.error(JSON.stringify(exceptions.map(event => event.params?.exceptionDetails?.exception?.description || event.params), null, 2))
    process.exitCode = 1
  }
  socket.close()
} finally {
  chrome.kill('SIGTERM')
  await new Promise(resolve => chrome.once('exit', resolve))
  await rm(dir, { recursive: true, force: true }).catch(error => console.error('cleanup', error.code))
}

function pageHtml(css) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>${css.replace(/<\/style/g, '<\\/style')}</style>
</head>
<body>
<div id="root"></div>
<script>
window.__errors = []
window.addEventListener('error', event => window.__errors.push(String(event.message)))
window.__ModuleLoader__ = { load(def) { window.__DEF = def } }
</script>
<script src="./client.js"></script>
<script>
function createMiniReact() {
  const values = []
  const deps = []
  const clean = []
  let cursor = 0
  let host = null
  let render = null
  let scheduled = false
  const pending = []
  function schedule() {
    if (scheduled) return
    scheduled = true
    queueMicrotask(() => { scheduled = false; rerender() })
  }
  function useState(init) {
    const i = cursor++
    if (!Object.hasOwn(values, i)) values[i] = typeof init === 'function' ? init() : init
    return [values[i], next => {
      const value = typeof next === 'function' ? next(values[i]) : next
      if (Object.is(value, values[i])) return
      values[i] = value
      schedule()
    }]
  }
  function useRef(init) {
    const i = cursor++
    if (!Object.hasOwn(values, i)) values[i] = { current: init }
    return values[i]
  }
  function useEffect(fn, nextDeps) {
    const i = cursor++
    const prev = deps[i]
    const changed = !prev || !nextDeps || nextDeps.length !== prev.length || nextDeps.some((item, index) => !Object.is(item, prev[index]))
    if (changed) pending.push({ i, fn, nextDeps })
  }
  const Fragment = Symbol('fragment')
  function h(type, props, ...children) {
    return { type, props: props || {}, children: children.flat(Infinity).filter(child => child != null && child !== false && child !== true) }
  }
  function apply(el, key, value) {
    if (key === 'className') el.className = value || ''
    else if (key === 'style' && value && typeof value === 'object') {
      for (const [name, item] of Object.entries(value)) el.style[name] = item == null ? '' : String(item)
    } else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value)
    else if (value != null && key !== 'children' && key !== 'ref') {
      if (value === true) el.setAttribute(key, '')
      else if (value !== false) el.setAttribute(key, String(value))
    }
  }
  function draw(node) {
    if (node == null || node === false) return document.createTextNode('')
    if (typeof node === 'string' || typeof node === 'number') return document.createTextNode(String(node))
    if (Array.isArray(node)) {
      const fragment = document.createDocumentFragment()
      node.forEach(child => fragment.appendChild(draw(child)))
      return fragment
    }
    if (typeof node.type === 'function') return draw(node.type({ ...node.props, children: node.children }))
    if (node.type === Fragment) {
      const fragment = document.createDocumentFragment()
      node.children.forEach(child => fragment.appendChild(draw(child)))
      return fragment
    }
    if (node.type === 'portal') {
      const placed = draw(node.children[0])
      document.body.appendChild(placed)
      portals.push(placed)
      return document.createTextNode('')
    }
    const el = document.createElement(node.type)
    for (const [key, value] of Object.entries(node.props || {})) apply(el, key, value)
    node.children.forEach(child => el.appendChild(draw(child)))
    return el
  }
  const portals = []
  function rerender() {
    cursor = 0
    pending.length = 0
    portals.splice(0).forEach(node => node.remove())
    host.replaceChildren(draw(render()))
    const batch = pending.splice(0)
    for (const effect of batch) {
      if (typeof clean[effect.i] === 'function') clean[effect.i]()
      const next = effect.fn()
      clean[effect.i] = typeof next === 'function' ? next : null
      deps[effect.i] = effect.nextDeps
    }
  }
  return {
    Fragment, createElement: h, createPortal(node) { return { type: 'portal', props: {}, children: [node] } }, useState, useEffect, useLayoutEffect: useEffect, useRef,
    useMemo: fn => fn(), useSyncExternalStore: (_sub, get) => { try { return get() } catch { return undefined } },
    Component: class {}, mount(fn, el) { host = el; render = fn; rerender() },
  }
}
function sample(lang) {
  const long = '这是一段故意写得很长的原话，用来检查默认只露三行，点开以后才看到全文。'.repeat(4)
  const quotes = Array.from({ length: 6 }, (_, index) => ({
    quote: index === 0 ? long : '原话 ' + (index + 1) + '：目录一个字节都别动。',
    where: index < 3 ? '2026-12-14 · 会话 abcdef12 #' + (index + 1) : '2026-12-18 · 会话 fedcba98 #' + (index + 1),
    identity: { model: index < 3 ? 'Model A' : 'Model B', host: 'DSH' },
  }))
  const card = (domain, title, extra = {}) => ({
    dimension: domain, title, body: '事件句不该在标题下再出现一次。\\n\\n这里是分析正文。',
    eventTitle: '事件句不该在标题下再出现一次。', shareLine: '一句短摘要',
    evidence: [{ quote: '短原话。', where: '2026-12-02 · 会话 abcdef12 #9' }],
    judgment: '判断依据', counterHypothesis: '另一种可能不应出现', ...extra,
  })
  return {
    meta: { id: 'synth-' + lang, generation: { stages: 2 } },
    title: lang === 'de' ? 'Zusammenarbeitsrückblick' : '合成复盘',
    prelude: '总评默认折叠',
    mirrors: [
      card('H1.1', '六句原话的掌舵', { evidence: quotes, position: { left: '交给模型', right: '自己收口', place: 'right', word: '偏自己收口' }, gain: '返工变少', cost: '多确认一次', mechanism: '先把拍板和出稿拆开。' }),
      card('H1.2', 'Zusammenarbeitsrückblickprüfung'),
      card('H2.1', '旧格式没有新字段', { position: undefined, gain: '', cost: '', mechanism: '' }),
      card('H3.1', '自己先写骨架'),
    ],
    ai_side: {
      mirrors: [card('A3.3', '没让动的目录被改了', { polarity: 'critical' }), card('A2.1', '追问后松口', { polarity: 'mixed' }), card('A2.4', '没跑的检查说了没跑', { polarity: 'positive' })],
      note_to_ai: '只改这次点名的文件；其余只列建议。',
    },
    society: [card('S2.1', '对外先砍掉黑话'), card('S3.1', '读者语言自己留住')],
    chapterQuestions: { H: '下一次还是自己收口吗？' },
    advice: { H: [{ title: '优化建议', body: '先写验收再放行。' }] },
    experiments: [{ try: '未提升的小实验', why: '没有占用小技巧时留在下面' }],
    motiveGuesses: { H: [{ title: '锁目录的两种动机', summary: '不只是为了整齐', guesses: ['防顺手改坏旧路径', '这轮只想验一个导出'], evidence: [{ quote: '目录一个字节都别动。', where: '2026-12-04 · 会话 abcdef12 #8' }] }] },
  }
}
function overflow() {
  const bad = []
  for (const el of document.body.querySelectorAll('*')) {
    if (el.scrollWidth <= el.clientWidth + 2 || el.clientWidth === 0) continue
    const style = getComputedStyle(el)
    if (style.overflowX === 'auto' || style.overflowX === 'scroll' || style.overflowX === 'hidden' || style.overflowX === 'clip') continue
    bad.push((el.className || el.tagName) + ' ' + el.scrollWidth + '>' + el.clientWidth)
    if (bad.length > 6) break
  }
  return bad
}
async function waitPaint() { await new Promise(resolve => setTimeout(resolve, 40)) }
function mount(lang) {
  const React = createMiniReact()
  const api = window.__DEF.factory(() => React)
  const root = document.getElementById('root')
  root.replaceChildren()
  const shell = document.createElement('div')
  shell.className = 'mel'
  shell.lang = lang
  root.appendChild(shell)
  React.mount(() => React.createElement(api.ReviewCards, { review: sample(lang), t: key => key, style: 'greek', lang }), shell)
  const collabBtn = document.getElementById('mel-step-collab')
  if (collabBtn) collabBtn.click()
  return shell
}
window.__run = async () => {
  const problems = []
  const checks = []
  try {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText(text) { window.__copied = text; return Promise.resolve() } } })
  } catch {}
  const scenarios = [
    ['zh', 'light', 1280],
    ['zh', 'dark', 1280],
    ['de', 'light', 1280],
    ['zh', 'light', 390],
    ['de', 'dark', 390],
  ]
  for (const [lang, theme, width] of scenarios) {
    document.documentElement.lang = lang
    document.body.toggleAttribute('data-ds-dark-theme', theme === 'dark')
    document.body.style.width = width + 'px'
    mount(lang)
    await waitPaint()
    document.querySelector('.mel').style.width = width + 'px'
    const local = overflow()
    const stage = document.querySelector('.mel-stage')
    const stageOverflow = stage && stage.scrollWidth > width + 2
    const kids = stage ? [...stage.children].map(el => (el.className || el.tagName) + ' ' + el.scrollWidth + '/' + el.clientWidth).join('; ') : ''
    if (stageOverflow || local.length) problems.push(lang + ' ' + theme + ' ' + width + ' overflow ' + JSON.stringify(local) + ' stage ' + (stage ? stage.scrollWidth : 0) + ' kids ' + kids)
    else checks.push(lang + ' ' + theme + ' ' + width + ' no overflow')
    const cards = [...document.querySelectorAll('.mel-cv-card, .mel-cv-quiet')]
    const thin = cards.filter(node => {
      const color = getComputedStyle(node).backgroundColor
      const match = color.match(/rgba?\(([^)]+)\)/)
      if (!match) return false
      const parts = match[1].split(',').map(part => Number(part))
      return parts.length === 4 && parts[3] < 0.98
    })
    if (thin.length) problems.push(lang + ' ' + theme + ' translucent cards ' + thin.length)
    if (cards.length < 10) problems.push(lang + ' expected cards, got ' + cards.length)
    const steps = [...document.querySelectorAll('.mel-step-pill')].map(node => node.textContent)
    if (steps.length !== 5) problems.push('steps ' + steps.join('|'))
  }
  document.body.style.width = '1280px'
  document.body.removeAttribute('data-ds-dark-theme')
  document.documentElement.lang = 'zh'
  mount('zh')
  await waitPaint()
  const quoteCard = [...document.querySelectorAll('.mel-cv-card')].find(node => node.textContent.includes('六句原话'))
  if (!quoteCard) { problems.push("quote card missing " + [...document.querySelectorAll(".mel-cv-card")].map(node => node.textContent.slice(0, 24)).join(" | ")); return { ok: false, problems, checks } }
  quoteCard.click()
  await waitPaint()
  const dialog = document.querySelector('.mel-cv-dialog')
  if (!dialog) problems.push('dialog missing')
  else {
    const text = dialog.textContent
    if (text.includes('另一种可能')) problems.push('counter hypothesis visible')
    if (text.includes('事件句不该在标题下再出现一次')) problems.push('event title repeated')
    if (!dialog.querySelector('.mel-cv-track')) problems.push('position track missing')
    if (!dialog.querySelector('.mel-cv-index')) problems.push('quote index missing')
    if (!dialog.querySelector('q.is-clamp')) problems.push('long quote not clamped')
    checks.push('dialog diagnostic layout')
    const mask = document.querySelector('.mel-cv-mask')
    const box = mask?.getBoundingClientRect()
    const dialogBox = dialog.getBoundingClientRect()
    const centered = box && box.width > window.innerWidth * 0.9 && box.height > window.innerHeight * 0.9
      && Math.abs((dialogBox.top + dialogBox.height / 2) - window.innerHeight / 2) < window.innerHeight * 0.2
    if (!centered) problems.push('dialog not centered ' + JSON.stringify(box))
    else checks.push('dialog covers and centers')
    const rubric = dialog.querySelector('.mel-cv-rubric')
    rubric.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
    await waitPaint()
    if (!document.querySelector('.mel-cv-tip')) problems.push('rubric tooltip missing')
    else checks.push('rubric tooltip')
    rubric.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
    await waitPaint()
    if (document.querySelector('.mel-cv-tip')) problems.push('tooltip stayed after mouse leave')
    else checks.push('tooltip dismisses')
    const before = dialog.querySelector('h2').textContent
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await waitPaint()
    const after = document.querySelector('.mel-cv-dialog h2')?.textContent
    if (!after || after === before) problems.push('arrow did not change card')
    else checks.push('arrow paging')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await waitPaint()
    if (document.querySelector('.mel-cv-dialog')) problems.push('escape did not close')
    else checks.push('escape closes')
  }
  const oldCard = [...document.querySelectorAll('.mel-cv-card')].find(node => node.textContent.includes('旧格式'))
  oldCard.click()
  await waitPaint()
  if (document.querySelector('.mel-cv-track')) problems.push('old card showed a position track')
  else checks.push('old card hides new fields')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  await waitPaint()
  const tip = document.querySelector('.mel-cv-copy')
  if (!tip) problems.push('tip copy missing')
  else {
    tip.click()
    await waitPaint()
    const again = document.querySelector('.mel-cv-copy')
    const copied = window.__copied === '只改这次点名的文件；其余只列建议。' || (again && again.textContent.includes('已复制'))
    if (!copied) problems.push('copy text ' + window.__copied + ' / ' + (again ? again.textContent : 'missing'))
    else checks.push('tip copied')
  }
  document.body.style.width = '390px'
  mount('de')
  await waitPaint()
  const longTitle = [...document.querySelectorAll('.mel-cv-card h3')].find(node => node.textContent.includes('Zusammenarbeitsrückblickprüfung'))
  if (!longTitle) problems.push('german title missing')
  else if (longTitle.scrollWidth > longTitle.clientWidth + 2) problems.push('german title overflow')
  else checks.push('german title wraps')
  if (window.__errors.length) problems.push('errors ' + window.__errors.join(' | '))
  return { ok: problems.length === 0, problems, checks }
}
</script>
</body>
</html>`
}
