// Semi-open "Letter from AI" (public layer only: H/A/S, zero domain I).
// Strategic editorial framing (~75% open creative freedom, ~25% hard honesty & evidence anchors).
import { normalizeModelIdentity } from './free-review.mjs'

const LANG_NAME = {
  zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어',
  es: 'Español', fr: 'Français', de: 'Deutsch', ru: 'Русский', pt: 'Português',
}
const AI_TERM = {
  zh: 'AI', en: 'AI', ja: 'AI', ko: 'AI',
  es: 'IA', fr: 'IA', de: 'KI', ru: 'ИИ', pt: 'IA',
}

export const LETTER_SPARKS = [
  { id: 'candor', labels: { zh: '坦白局：说说这次最让我在意的一个反差或卡点', en: 'Candid note: one contrast or friction point worth naming aloud' } },
  { id: 'turns', labels: { zh: '转折点：哪一次你喊停或改向，真正改变了我俩后面的节奏', en: 'Turning point: the pause or pivot that changed our whole rhythm' } },
  { id: 'craft', labels: { zh: '分工边界：哪些事你留得很稳，哪些事交给我时我们配合得最像搭档', en: 'Division of craft: what you kept tight and where handing off really clicked' } },
  { id: 'blindspot', labels: { zh: '彼此盲区：一件我自己（AI）容易犯傻、而你刚好提醒或没提醒我的事', en: 'Blind spots: something AI tends to miss that showed up in how we worked' } },
  { id: 'quiet', labels: { zh: '留白与余韵：在赶进度之外，一个不起眼但很能代表你工作气质的小细节', en: 'Small detail: one quiet choice that says more about your style than any headline' } },
  { id: 'next', labels: { zh: '写给下一次：如果我们明天重新坐下来开工，我最想跟你约好的一件小事', en: 'For next time: one small pact worth trying when we sit down together again' } },
]

function hashStr(seed = '') {
  let h = 2166136261 >>> 0
  for (const ch of String(seed || '')) {
    h ^= ch.codePointAt(0)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h >>> 0
}

export function pickLetterSpark(seed = '') {
  return LETTER_SPARKS[hashStr(seed || 'melete-letter') % LETTER_SPARKS.length]
}

const str = value => typeof value === 'string' ? value.trim() : ''
const arr = value => Array.isArray(value) ? value : []
const stripCite = value => str(value).replace(/\[E\d{2,}\]|\bE\d{2,}\b/gi, '').replaceAll('**', '').trim()
const cleanPlain = (value, max = 2000) => [...stripCite(value)].slice(0, max).join('').trim()
const comparable = text => String(text || '').replace(/\s+/g, ' ').replace(/(?:…+|\.{3})$/, '').trim()
const looseComparable = text => comparable(text).toLowerCase().replace(/[\s，。、；：！？,.;:!?'""「」『』（）()\[\]-]/g, '')

function hintMatchesQuote(quote, hint) {
  const cq = comparable(quote)
  const ch = comparable(String(hint || '').replace(/^[「『“]|[」』”]$/g, ''))
  if (!cq || !ch) return false
  const lh = looseComparable(ch)
  const len = [...lh].length
  return len >= 2 && len <= 12 && looseComparable(cq).includes(lh)
}

/**
 * Extract strictly public (H/A/S) excerpts from a saved review or stage output,
 * indexing every citable quote with an in-memory [E01], [E02]... handle.
 * Never reads self, inner, portraitTraits, or self_letter.
 */
export function buildPublicLetterInput(reviewOrCards) {
  const byId = new Map()
  const byRef = new Map()
  const lines = []
  let seq = 0

  const addEntry = (domain, dim, title, eventTitle, shareDate, shareMoment, evidence) => {
    const label = [domain, dim].filter(Boolean).join(' · ')
    const head = [label, eventTitle || title].filter(Boolean).join(' — ')
    if (head) lines.push(`### ${head}`)
    if (title && eventTitle && title !== eventTitle) lines.push(`观察：${stripCite(title).slice(0, 120)}`)
    if (shareDate) lines.push(`时间：${stripCite(shareDate).slice(0, 32)}`)
    if (shareMoment) lines.push(`现场切片：${stripCite(shareMoment).slice(0, 100)}`)
    for (const ev of arr(evidence).slice(0, 3)) {
      const quote = comparable(str(ev?.quote))
      const where = str(ev?.where)
      if (!quote) continue
      const id = 'E' + String(++seq).padStart(2, '0')
      const record = { id, key: where || id, quote: quote.slice(0, 240), where: where || '' }
      byId.set(id, record)
      const list = byRef.get(record.key) || []
      list.push(record)
      byRef.set(record.key, list)
      lines.push(`[${id}] 「${record.quote}」${where ? ` · ${where}` : ''}`)
    }
    lines.push('')
  }

  const pushCard = (domain, card) => {
    if (!card || typeof card !== 'object') return
    const dim = str(card.dimension)
    if (/^I[1-6]/i.test(dim) || /^(?:self|inner)$/i.test(str(card.domain))) return
    addEntry(domain, dim, str(card.title), str(card.eventTitle), str(card.shareDate), str(card.shareMoment), card.evidence)
  }

  if (Array.isArray(reviewOrCards)) {
    for (const item of reviewOrCards) {
      if (!item) continue
      const dom = item.domain || String(item.dimension || '').slice(0, 1).toUpperCase() || 'H'
      if (dom === 'I') continue
      addEntry(dom, item.dimension, item.title, item.event || item.eventTitle, item.date || item.shareDate, item.moment || item.shareMoment, item.evidence || arr(item.quotes).map(q => ({ quote: q, where: item.date || '' })))
    }
  } else if (reviewOrCards && typeof reviewOrCards === 'object') {
    for (const card of arr(reviewOrCards.mirrors)) pushCard('H', card)
    for (const card of arr(reviewOrCards.ai_side?.mirrors)) pushCard('A', card)
    for (const card of arr(reviewOrCards.society)) pushCard('S', card)
    for (const [key, dom] of [['human', 'H'], ['ai', 'A'], ['society', 'S']]) {
      if (reviewOrCards.tooling?.[key]) pushCard(dom, reviewOrCards.tooling[key])
    }
    const qs = ['H', 'A', 'S'].map(d => str(reviewOrCards.chapterQuestions?.[d]) ? `${d}: ${str(reviewOrCards.chapterQuestions[d])}` : '').filter(Boolean)
    if (qs.length) lines.push('### 本期公开章节问题', ...qs, '')
    if (str(reviewOrCards.ai_side?.note_to_ai)) lines.push('### 给 AI 的操作指令', stripCite(reviewOrCards.ai_side.note_to_ai).slice(0, 240), '')
  }

  return {
    text: lines.join('\n').trim(),
    byId,
    byRef,
    count: seq,
  }
}

export function aiLetterPrompt({ publicText, lang = 'zh', sparkSeed = '', writerRole = 'unknown', rangeLabel = '', countHint = '' }) {
  const code = String(lang || 'zh').slice(0, 2).toLowerCase()
  const langName = LANG_NAME[code] || LANG_NAME.en
  const aiTerm = AI_TERM[code] || 'AI'
  const spark = pickLetterSpark(sparkSeed)
  const sparkLabel = spark.labels[code] || spark.labels.en
  const roleHint = writerRole === 'reviewer-only'
    ? '【执笔身份】你这次只负责读完公开记录后写信（未亲手参与那些旧对话）。请以「读档搭档」的真实身份落笔，坦诚区分你与当时对话里的模型，不要冒认自己说过的话。'
    : writerRole === 'collaborator'
      ? '【执笔身份】你在本期公开记录里实际参与了协作。你可以自然以并肩合作过的搭档口吻写信，但仍只谈记录里看得到的事。'
      : '【执笔身份】历史参与模型记录不完整；写信时只谈公开记录里看得到的事与这次阅读感受，不要冒认具体旧对话。'

  return {
    system: [
      `请你以「直白搭档」的身份，用 ${langName} 给用户写一封独立、诚实、有余味的信（AI 的信 / Letter from AI）。`,
      '【定位】这是半开放创作栏目：不设僵硬提纲、不搞八股段落、不做打分总结。你可以自由决定这封信的切入点、语气温度、节奏和结构——就像两个配合了一段时间的熟人，收工后坐在桌对面，直白又克制地聊几句心里真正注意到的东西。',
      '【少量的硬边界，其余交给你发挥】',
      '1. 仅依据下面提供的公开协作记录（你的用法 / AI 的表现 / 社会互动）。绝不碰情绪健康、个人隐私或未记录的第三方本人；没看到下文的事直接说不知道，不编造数字或结局。',
      '2. 语气坦率、平等、不讨好、不说教。可以有温柔，也可以有轻微锋芒或幽默，前提是每句锋芒都踩在记录里确实发生过的事上。',
      `3. 普通正文可用第一人称「我」直接和「你」对话；提到历史记录里的其他 AI 或泛指 AI 时用「${aiTerm}」。`,
      '4. 若信里引用或暗指某段具体记录，可在 highlights 里附上 {"phrase":"信中原文的短句","id":"E01","hint":"原话里2到8字的连续锚词","alt":"另一种说得通的读法（可选）"}。短编号 [E##] 不要出现在信件正文里。',
      '5. 模型身份落款（colophon）由宿主按实测信息自动盖章，请你不要自行填写或猜测自己的模型 ID、版本或厂商。',
      roleHint,
      `【可选灵感，仅供参考，随时可以抛开自定角度】${sparkLabel}`,
      '【形式自由度】篇幅随材料自然决定（一般约 250–900 字或等量；材料很少时写一封干净利落的短笺也很好）。blocks 可自由组合任意顺序：',
      '- {"kind":"p","text":"一段散文"}',
      '- {"kind":"h","text":"安静的小标题（可选）"}',
      '- {"kind":"quote","text":"值得单独拎出来的一句话","note":"你的简短回应（可选）"}',
      '- {"kind":"aside","text":"一句直白或俏皮的旁白/小吐槽（可选）"}',
      '- {"kind":"divider"}',
      '- {"kind":"list","items":["短条目1","短条目2"]}',
      '如果你更想写一气呵成的纯散文，也可以只填 body 字符串、把 blocks 留空。',
      '只返回合法 JSON：{"title":"","dateLine":"","toneTag":"","salutation":"","blocks":[{"kind":"p","text":""}],"body":"","signoff":"","ps":"","closingQuestion":"","highlights":[{"phrase":"","id":"","hint":"","alt":""}]}',
    ].join('\n\n'),
    user: [
      rangeLabel ? `本期时间范围：${rangeLabel}` : '',
      countHint ? `参考背景：${countHint}` : '',
      '【公开协作记录摘录（仅 H / A / S，不含自我观察）】',
      publicText || '（暂无可引用的摘录）',
    ].filter(Boolean).join('\n\n'),
  }
}

const BLOCK_KINDS = new Set(['p', 'h', 'quote', 'aside', 'divider', 'list'])

function sanitizeBlocks(rawBlocks, rawBody, plainFn) {
  const out = []
  for (const item of arr(rawBlocks)) {
    if (!item || typeof item !== 'object') continue
    const kind = str(item.kind).toLowerCase()
    if (!BLOCK_KINDS.has(kind)) continue
    if (kind === 'divider') {
      if (out.length && out[out.length - 1].kind !== 'divider') out.push({ kind: 'divider' })
      continue
    }
    if (kind === 'list') {
      const items = arr(item.items).map(x => plainFn(typeof x === 'string' ? x : '', 240)).filter(Boolean).slice(0, 8)
      if (items.length) out.push({ kind: 'list', items })
      continue
    }
    const text = plainFn(item.text, kind === 'h' ? 80 : 1200)
    if (!text) continue
    if (kind === 'quote') {
      const note = plainFn(item.note, 260)
      out.push({ kind: 'quote', text, ...(note ? { note } : {}) })
    } else {
      out.push({ kind, text })
    }
  }
  if (!out.length && str(rawBody)) {
    for (const para of str(rawBody).replace(/\r\n?/g, '\n').split(/\n{2,}/)) {
      const text = plainFn(para, 1200)
      if (text) out.push({ kind: 'p', text })
    }
  }
  return out.slice(0, 24)
}

function letterFullText(blocks, ps, closingQuestion) {
  const parts = []
  for (const b of blocks) {
    if (b.kind === 'list') parts.push(b.items.join('\n'))
    else if (b.text) parts.push(b.text + (b.note ? '\n' + b.note : ''))
  }
  if (ps) parts.push(ps)
  if (closingQuestion) parts.push(closingQuestion)
  return parts.join('\n')
}

export function normalizeAiLetter(raw, { byId = new Map(), byRef = new Map(), plain = null, colophon = null, sparkId = '' } = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const cleanFn = typeof plain === 'function' ? (v, max) => [...stripCite(plain(v))].slice(0, max).join('').trim() : cleanPlain
  const blocks = sanitizeBlocks(raw.blocks, raw.body, cleanFn)
  if (!blocks.length) return null
  const title = cleanFn(raw.title, 64)
  const dateLine = cleanFn(raw.dateLine, 80)
  const toneTag = cleanFn(raw.toneTag, 24)
  const salutation = cleanFn(raw.salutation, 64)
  const signoff = cleanFn(raw.signoff, 80)
  const ps = cleanFn(raw.ps, 360)
  const closingQuestion = cleanFn(raw.closingQuestion, 240)
  const bodyBlob = letterFullText(blocks, ps, closingQuestion)

  const seenPhrases = new Set()
  const highlights = []
  for (const entry of arr(raw.highlights)) {
    if (!entry || typeof entry !== 'object') continue
    const phrase = cleanFn(entry.phrase, 100)
    if (!phrase || phrase.length < 2 || seenPhrases.has(phrase) || !bodyBlob.includes(phrase)) continue
    let matched = null
    const rawId = str(entry.id).replace(/^\[|\]$/g, '').toUpperCase()
    if (rawId) {
      const rec = byId.get(rawId)
      if (rec && hintMatchesQuote(rec.quote, entry.hint || entry.quote)) matched = rec
    } else if (str(entry.quote)) {
      const q = comparable(str(entry.quote))
      for (const records of byRef.values()) {
        const hit = records.find(r => comparable(r.quote).includes(q))
        if (hit) { matched = hit; break }
      }
    }
    if (!matched) continue
    seenPhrases.add(phrase)
    const alt = cleanFn(entry.alt, 220)
    highlights.push({
      phrase,
      quote: matched.quote,
      where: matched.where,
      ...(alt ? { alt } : {}),
    })
    if (highlights.length >= 10) break
  }

  const verifiedColophon = colophon ? normalizeModelIdentity(colophon) : null
  return {
    version: 1,
    ...(title ? { title } : {}),
    ...(dateLine ? { dateLine } : {}),
    ...(toneTag ? { toneTag } : {}),
    ...(salutation ? { salutation } : {}),
    blocks,
    ...(signoff ? { signoff } : {}),
    ...(ps ? { ps } : {}),
    ...(closingQuestion ? { closingQuestion } : {}),
    ...(highlights.length ? { highlights } : {}),
    ...(sparkId ? { sparkId } : {}),
    ...(verifiedColophon ? { colophon: verifiedColophon } : {}),
  }
}

export function aiLetterPlainText(letter) {
  if (!letter || typeof letter !== 'object') return ''
  const out = []
  if (letter.title) out.push(`# ${letter.title}`)
  if (letter.dateLine) out.push(letter.dateLine)
  if (letter.salutation) out.push('', letter.salutation)
  for (const b of arr(letter.blocks)) {
    if (b.kind === 'h') out.push('', `## ${b.text}`)
    else if (b.kind === 'p') out.push('', b.text)
    else if (b.kind === 'quote') {
      out.push('', `> ${b.text}`)
      if (b.note) out.push(`> — ${b.note}`)
    } else if (b.kind === 'aside') out.push('', `[${b.text}]`)
    else if (b.kind === 'divider') out.push('', '---')
    else if (b.kind === 'list') out.push('', ...b.items.map(i => `- ${i}`))
  }
  if (letter.closingQuestion) out.push('', `? ${letter.closingQuestion}`)
  if (letter.signoff) out.push('', `— ${letter.signoff}`)
  if (letter.ps) out.push('', `P.S. ${letter.ps}`)
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}
