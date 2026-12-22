// Museum-placard observer traits for Step 04 (Self-Portrait) top constellation.
// Strictly derived from user-only evidence in domain I (zero AI replies, zero clinical diagnosis).

export const PORTRAIT_TRAIT_SLOTS = [
  'aura',
  'taste',
  'tell',
  'taboo',
  'power',
  'element',
  'compass',
  'omen',
]

export const PORTRAIT_SLOT_LABELS = {
  zh: {
    aura: '气质 · 像什么',
    taste: '偏好 · 偏爱',
    tell: '破绽 · 口头禅',
    taboo: '雷区 · 忌口',
    power: '绝活 · 手法',
    element: '节气 · 气象',
    compass: '底牌 · 软肋',
    omen: '签语 · 彩蛋',
  },
  en: {
    aura: 'Aura · Likeness',
    taste: 'Taste · Drawn to',
    tell: 'Tell · Habit',
    taboo: 'Allergy · Hard no',
    power: 'Craft · Signature',
    element: 'Climate · Rhythm',
    compass: 'Anchor · Soft spot',
    omen: 'Fortune · Footnote',
  },
  ja: {
    aura: '気配 · たとえるなら',
    taste: '好み · ひかれるもの',
    tell: 'くせ · 口ぐせ',
    taboo: '地雷 · 苦手',
    power: '得意技 · 手さばき',
    element: '季候 · リズム',
    compass: '本心 · やわらかな所',
    omen: 'みくじ · おまけ',
  },
  ko: {
    aura: '기질 · 닮은 결',
    taste: '취향 · 끌리는 것',
    tell: '버릇 · 말투',
    taboo: '지뢰 · 사절',
    power: '장기 · 손기술',
    element: '기후 · 리듬',
    compass: '본심 · 무른 곳',
    omen: '점괘 · 부록',
  },
  es: {
    aura: 'Aura · Semejanza',
    taste: 'Gusto · Afición',
    tell: 'Tic · Costumbre',
    taboo: 'Alergia · Límite',
    power: 'Oficio · Jugada',
    element: 'Clima · Ritmo',
    compass: 'Ancla · Punto débil',
    omen: 'Oráculo · Guiño',
  },
  fr: {
    aura: 'Aura · Figure',
    taste: 'Goût · Attirance',
    tell: 'Tic · Signature',
    taboo: 'Allergie · Refus',
    power: 'Savoir-faire · Geste',
    element: 'Climat · Rythme',
    compass: 'Ancrage · Point tendre',
    omen: 'Oracle · Clin d’œil',
  },
  de: {
    aura: 'Aura · Bild',
    taste: 'Geschmack · Vorliebe',
    tell: 'Tick · Eigenart',
    taboo: 'No-Go · Reizpunkt',
    power: 'Kunststück · Griff',
    element: 'Klima · Takt',
    compass: 'Anker · Weiche Stelle',
    omen: 'Orakel · Randnotiz',
  },
  ru: {
    aura: 'Образ · Похожесть',
    taste: 'Вкус · Тяга',
    tell: 'Примета · Привычка',
    taboo: 'Табу · Неприятие',
    power: 'Приём · Почерк',
    element: 'Климат · Ритм',
    compass: 'Якорь · Мягкое место',
    omen: 'Знак · Приписка',
  },
  pt: {
    aura: 'Aura · Figura',
    taste: 'Gosto · Afinidade',
    tell: 'Sinal · Mania',
    taboo: 'Alergia · Limite',
    power: 'Ofício · Golpe',
    element: 'Clima · Ritmo',
    compass: 'Âncora · Ponto sensível',
    omen: 'Oráculo · Nota leve',
  },
}

export const PORTRAIT_TRAIT_PROMPT = [
  '除了 cards（下方客观专业分析档案），请在同一个 JSON 中额外返回 portraitTraits（4–8 张，上限 8 张）：',
  '它们是陈列在雕塑两侧的「博物馆展签 / 旁观者侧影铭牌」，从别人站在展厅外观察你的视角出发，带点 MBTI / 星座 / 签语般的趣味性和画面感，但每条都必须踩在你真实写下的话上（严禁编造、严禁贴医疗诊断）。',
  '字数像博物馆铭牌一样短而准：',
  '- slot：从以下 8 个角度中挑选，不重复：aura（气质·像什么）/ taste（偏好·偏爱）/ tell（破绽·口头禅）/ taboo（雷区·忌口）/ power（绝活·手法）/ element（节气·气象）/ compass（底牌·软肋）/ omen（签语·彩蛋，好玩为主，标明图个乐呵）',
  '- badge：可选极短趣味角标（2–6 字，如「守门签」「口味签」「彩蛋签」）',
  '- title：3–10 字有画面感的展签标题（如「先封闸的造桥人」「『顺便』从来不顺便」）',
  '- blurb：18–48 字简洁一句，像策展人写的旁注，有趣但不浮夸',
  '- altRead：可选一句轻松的反转/另一种读法（≤36 字，如「也可能是纯怕返工」）',
  '- evidence：1–2 条来自用户亲述的 [{"id":"E01","hint":"3到6字锚词"}]',
].join('\n')

const SLOT_SET = new Set(PORTRAIT_TRAIT_SLOTS)
const str = value => typeof value === 'string' ? value.trim() : ''
const list = value => Array.isArray(value) ? value : []
const HEALTH_DIAG_RE = /抑郁症|焦虑症|双相|精神分裂|ADHD|自闭症|diagnos(?:ed|is)|clinical disorder/i

export function normalizePortraitTraits(rawTraits, collectEvidenceFn, plainFn) {
  const seen = new Set()
  const out = []
  for (const item of list(rawTraits)) {
    if (!item || typeof item !== 'object') continue
    const rawSlot = str(item.slot).toLowerCase()
    const slot = SLOT_SET.has(rawSlot) ? rawSlot : PORTRAIT_TRAIT_SLOTS.find(s => !seen.has(s)) || ''
    if (!slot || seen.has(slot)) continue
    const title = [...plainFn(item.title)].slice(0, 28).join('').trim()
    const blurb = [...plainFn(item.blurb)].slice(0, 120).join('').trim()
    const badge = [...plainFn(item.badge)].slice(0, 16).join('').trim()
    const altRead = [...plainFn(item.altRead)].slice(0, 96).join('').trim()
    const evidence = collectEvidenceFn(item.evidence)
    if (!title || !blurb || !evidence.length) continue
    if (HEALTH_DIAG_RE.test(`${title}\n${blurb}\n${altRead}`)) continue
    seen.add(slot)
    out.push({
      slot,
      ...(badge ? { badge } : {}),
      title,
      blurb,
      ...(altRead ? { altRead } : {}),
      evidence: evidence.slice(0, 2),
    })
    if (out.length >= 8) break
  }
  return out
}
