import test from 'node:test'
import assert from 'node:assert/strict'
import { loadLens, toMarkdown } from '../src/review.js'
import {
  aiLetterExtrasPrompt,
  aiLetterPlainText,
  aiLetterPrompt,
  avalancheHash,
  buildAiLetterInput,
  buildAiLetterInputFromDigest,
  DESK_GAME_CSP,
  normalizeAiLetter,
  normalizeLetterGifts,
  pickDeskGameAssignment,
  sanitizeDeskGame,
  sanitizeGiftSvg,
  wrapDeskGameHtml,
} from '../src/ai-letter.js'
import { isStaticHtml } from '../src/static-html.mjs'
import { normalizePortraitTraits } from '../src/portrait-traits.js'
import { generateAiLetterForReview, runReviewStages } from '../src/review-stages.js'
import { exportReviewHtml } from '../src/review-export.js'

const where1 = '2026-12-09 · 会话 1234abcd #1'
const where2 = '2026-12-12 · 会话 1234abcd #2'
const raw1 = '先别动旧目录，只改这一处就好'
const raw2 = '晚上写完这部分突然有点累，但还想看一眼效果'
const digest = {
  text: `- [用户 #1] 「${raw1}」 · ${where1}\n- [用户 #2] 「${raw2}」 · ${where2}`,
  attribution: { '1234abcd#1': { host: 'DSH', agent: 'DSH', model: 'synth-old-model', basis: 'event' } },
}

const sampleReview = {
  prelude: '这周先把边界立住了。',
  meta: { intention: '想看清自己和 AI 配合的卡点' },
  mirrors: [{
    dimension: 'H1.1',
    title: '先封闸再放行',
    eventTitle: 'Locked folder first',
    body: '你先划定不可改动范围，再推进具体修改。',
    judgment: '边界策略稳定',
    evidence: [{ quote: raw1, where: where1 }],
  }],
  self: [{ dimension: 'I1.1', title: 'PRIVATE_SELF_TITLE', body: 'PRIVATE_SELF_BODY', evidence: [{ quote: 'PRIVATE_SELF_QUOTE', where: 'x #1' }] }],
  inner: [{ dimension: 'I2.1', title: 'PRIVATE_INNER' }],
  portraitTraits: [{ slot: 'aura', title: 'PRIVATE_TRAIT', blurb: 'PRIVATE_BLURB', evidence: [{ quote: 'PRIVATE_TRAIT_QUOTE', where: 'x #2' }] }],
  self_letter: 'PRIVATE_LEGACY_LETTER',
  chapterQuestions: { H: 'Keep the guardrails?', I: 'PRIVATE_QUESTION' },
  experiments: [{ try: 'Try drafting tests first' }],
}

test('buildAiLetterInput leads with rhythm & concise anchors (no audit wall) and keeps scope=public isolated', () => {
  const withRhythm = {
    ...sampleReview,
    meta: {
      ...sampleReview.meta,
      stats: {
        shareStats: { activeDays: 18, daysSpan: 30, longestStreak: 6, withUserInput: 24, userMessages: 140 },
        rhythmDetail: {
          peak_window: '22:00 – 00:00',
          anchor_moment: { time: '2026-12-12 23:14', turns: 19 },
          monthly_intensity: [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 5, 18],
        },
      },
    },
    mirrors: [{
      ...sampleReview.mirrors[0],
      judgment: 'AUDIT_JUDGMENT_WALL_MUST_NOT_DUMP',
      counterHypothesis: 'AUDIT_COUNTER_WALL_MUST_NOT_DUMP',
    }],
  }
  const full = buildAiLetterInput(withRhythm)
  assert.equal(full.scope, 'full')
  assert.match(full.text, /跨时段与作息节律/)
  assert.match(full.text, /活跃天数：18 \/ 共跨 30 天/)
  assert.match(full.text, /最长连续出现：6 天/)
  assert.match(full.text, /22:00 – 00:00/)
  assert.match(full.text, /12 月/)
  assert.match(full.text, /Locked folder first/)
  assert.match(full.text, /想看清自己和 AI 配合的卡点/)
  assert.match(full.text, /PRIVATE_SELF_TITLE/)
  assert.match(full.text, /PRIVATE_TRAIT/)
  assert.match(full.text, /PRIVATE_QUESTION/)
  assert.match(full.text, /Try drafting tests first/)
  assert.doesNotMatch(full.text, /AUDIT_JUDGMENT_WALL_MUST_NOT_DUMP|AUDIT_COUNTER_WALL_MUST_NOT_DUMP/)

  const pub = buildAiLetterInput(withRhythm, { scope: 'public' })
  assert.equal(pub.scope, 'public')
  assert.equal(pub.count, 1)
  assert.match(pub.text, /Locked folder first/)
  assert.match(pub.text, /Keep the guardrails/)
  assert.doesNotMatch(pub.text, /PRIVATE_/)
})

test('aiLetterPrompt writes to a person with optional closing/ps, natural role voice, and zero mention of gifts or games', () => {
  const prompt = aiLetterPrompt({ contextText: '[E01] 「先别动旧目录」', scope: 'full', lang: 'zh', writerRole: 'reviewer-only' })
  assert.match(prompt.system, /写给人的信/)
  assert.match(prompt.system, /closingQuestion 和 ps 完全可以留空/)
  assert.match(prompt.system, /不用念免责声明/)
  assert.match(prompt.system, /标签可以自然使用/)
  assert.match(prompt.system, /AI 的判断并不准确，请以医生的诊断为准/)
  assert.match(prompt.system, /完整真实记录/)
  assert.doesNotMatch(prompt.system, /灵感切口|礼物|SVG|小游戏|deskGame|井字棋|纸飞机|严禁|绝不碰/)

  const pubPrompt = aiLetterPrompt({ contextText: '[E01] 「先别动旧目录」', scope: 'public', lang: 'en', writerRole: 'collaborator' })
  assert.match(pubPrompt.system, /English/)
  assert.match(pubPrompt.system, /只用公开协作记录/)
  assert.doesNotMatch(pubPrompt.system, /礼物|SVG|小游戏|deskGame/)
})

test('gift SVG sanitization normalizes monochrome colors, rejects unsafe/tiny/text SVGs, and never substitutes presets', () => {
  const goodSvg = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="24" fill="none" stroke="#000" stroke-width="2"/><path d="M26 42 L38 52 L56 30" fill="none" stroke="white" stroke-width="2"/></svg>'
  const cleaned = sanitizeGiftSvg(goodSvg)
  assert.match(cleaned, /stroke="currentColor"/)
  assert.doesNotMatch(cleaned, /stroke="#000"|stroke="white"/)

  assert.equal(sanitizeGiftSvg('<svg viewBox="0 0 80 80"><script>alert(1)</script><circle cx="40" cy="40" r="10"/><rect x="1" y="1" width="5" height="5"/></svg>'), '')
  assert.equal(sanitizeGiftSvg('<svg viewBox="0 0 80 80"><foreignObject></foreignObject><circle cx="40" cy="40" r="10"/><rect x="1" y="1" width="5" height="5"/></svg>'), '')
  assert.equal(sanitizeGiftSvg('<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="10"/><text x="10" y="20">Hi</text></svg>'), '')
  assert.equal(sanitizeGiftSvg('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><line x1="2" y1="2" x2="20" y2="20"/></svg>'), '')
  assert.equal(sanitizeGiftSvg('<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="10"/></svg>'), '')

  const gifts = normalizeLetterGifts([
    { name: '旧钥匙', why: '总先锁好门再动手。', quotePhrase: '先别动旧目录', svg: goodSvg },
    { name: '危险图标', why: '会被拦截', quotePhrase: '先别动旧目录', svg: '<svg viewBox="0 0 80 80" onload="alert(1)"><circle cx="40" cy="40" r="10"/><rect x="2" y="2" width="4" height="4"/></svg>' },
    { name: '没对上原句', why: '保留礼物但清掉未命中锚点', quotePhrase: '信里根本没这句话', svg: goodSvg },
  ], '你总说先别动旧目录，其实挺安心。')
  assert.equal(gifts.length, 2)
  assert.equal(gifts[0].quotePhrase, '先别动旧目录')
  assert.equal(gifts[1].quotePhrase, undefined)
})

test('desk game deterministic avalanche hash splits ~75% builtin (ttt/plane only) / ~25% AI and sanitizes iframe HTML', () => {
  const a1 = pickDeskGameAssignment('review-2026-12-23-abc123')
  const a2 = pickDeskGameAssignment('review-2026-12-23-abc123')
  assert.deepEqual(a1, a2)
  assert.ok(['ttt', 'plane'].includes(a1.builtin))
  assert.notEqual(avalancheHash('seed-1'), avalancheHash('seed-2'))

  let aiCount = 0
  let tttCount = 0
  for (let i = 0; i < 1000; i += 1) {
    const res = pickDeskGameAssignment(`rev-${i}-2026`)
    if (res.source === 'ai') aiCount += 1
    if (res.builtin === 'ttt') tttCount += 1
    assert.ok(['ttt', 'plane'].includes(res.builtin))
  }
  assert.ok(aiCount >= 180 && aiCount <= 320, `expected ~25% AI, got ${aiCount}/1000`)
  assert.ok(tttCount >= 420 && tttCount <= 580, `expected ~50% ttt, got ${tttCount}/1000`)

  const safeGame = sanitizeDeskGame({ title: '小风车', hint: '点一下转动', html: '<button id="b">转</button><script>b.onclick=()=>b.textContent+="·"</script>' })
  assert.ok(safeGame)
  const wrapped = wrapDeskGameHtml(safeGame.html)
  assert.ok(wrapped.includes(DESK_GAME_CSP))
  assert.match(wrapped, /connect-src 'none'/)

  for (const badHtml of [
    '<script>fetch("https://evil.example")</script><div>x</div>',
    '<script>localStorage.getItem("k")</script><div>x</div>',
    '<script>window.parent.postMessage(1,"*")</script><div>x</div>',
    '<script>eval("1+1")</script><div>x</div>',
    '<iframe src="https://evil.example"></iframe>',
    '<div>' + 'x'.repeat(13000) + '</div>',
  ]) {
    assert.equal(sanitizeDeskGame({ title: '坏', html: badHtml }), null)
  }
})

test('generateAiLetterForReview executes two-stage generation cleanly and survives Stage 2 failures without fake icons', async () => {
  const calls = []
  const goodSvg = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="22" fill="none" stroke="currentColor" stroke-width="2"/><line x1="40" y1="18" x2="40" y2="62" stroke="currentColor" stroke-width="2"/></svg>'
  // Find a deterministic seed that lands in the 25% AI bucket
  let aiSeed = 'seed-0'
  for (let i = 0; i < 200; i += 1) {
    if (pickDeskGameAssignment(`ai-test-${i}`).source === 'ai') { aiSeed = `ai-test-${i}`; break }
  }
  const input = buildAiLetterInput(sampleReview, { scope: 'full' })
  const { letter } = await generateAiLetterForReview({
    letterInput: input,
    seed: aiSeed,
    intention: '想看清卡点',
    moodHint: '深夜仍想看一眼',
    lang: 'zh',
    parse: JSON.parse,
    complete: async (prompt, stage) => {
      calls.push({ stage, system: prompt.system, user: prompt.user })
      if (stage === 'letter') {
        assert.doesNotMatch(prompt.system, /礼物|SVG|deskGame|小游戏/)
        return JSON.stringify({ title: '夜灯下', body: '你先锁住范围的时候很冷静。', signoff: '搭档' })
      }
      assert.equal(stage, 'letterExtras')
      assert.match(prompt.user, /你先锁住范围的时候很冷静/)
      assert.match(prompt.system, /deskGame/)
      return JSON.stringify({
        gifts: [
          { name: '铜锁', why: '留给那份稳住边界的习惯。', quotePhrase: '锁住范围', svg: goodSvg },
          { name: '废图', why: '坏 SVG 会被扔掉', quotePhrase: '很冷静', svg: '<svg viewBox="0 0 80 80"><script>1</script><circle cx="10" cy="10" r="4"/><line x1="1" y1="1" x2="5" y2="5"/></svg>' },
        ],
        deskGame: { title: '小拨片', hint: '点一下', html: '<button onclick="this.style.opacity=.5">拨</button>' },
      })
    },
  })
  assert.deepEqual(calls.map(c => c.stage), ['letter', 'letterExtras'])
  assert.equal(letter.gifts.length, 1)
  assert.equal(letter.gifts[0].name, '铜锁')
  assert.equal(letter.gifts[0].quotePhrase, '锁住范围')
  assert.equal(letter.deskGame.title, '小拨片')

  // Stage 2 throws -> letter survives cleanly with zero fake icons and zero deskGame
  const { letter: survived } = await generateAiLetterForReview({
    letterInput: input,
    seed: aiSeed,
    lang: 'zh',
    parse: JSON.parse,
    complete: async (_prompt, stage) => {
      if (stage === 'letter') return JSON.stringify({ title: '仍在', body: '信照旧留着。' })
      throw new Error('stage2-boom')
    },
  })
  assert.equal(survived.title, '仍在')
  assert.equal(survived.gifts, undefined)
  assert.equal(survived.deskGame, undefined)

  // Offline static HTML keeps sanitized gift SVG and omits interactive iframe/deskGame
  const html = exportReviewHtml({ meta: { id: aiSeed, lang: 'zh', generation: { stages: 2 } }, ...sampleReview, aiLetter: letter }, { includeSelf: true })
  assert.equal(isStaticHtml(html), true)
  assert.match(html, /铜锁/)
  assert.doesNotMatch(html, /<iframe|小拨片/)
})

test('aiLetterExtrasPrompt omits deskGame when includeGame is false', () => {
  const p = aiLetterExtrasPrompt({ letterText: '一段正文', includeGame: false, lang: 'zh' })
  assert.doesNotMatch(p.system, /deskGame/)
})

test('normalizeAiLetter keeps scope, verified highlights, strips spoofed colophon & bad refs, and supports generous prose', () => {
  const input = buildAiLetterInput([{ dimension: 'H1.1', eventTitle: 'Lock', evidence: [{ quote: raw1, where: where1 }] }], { scope: 'full' })
  const letter = normalizeAiLetter({
    title: '收工后的便条',
    toneTag: '坦白局',
    body: '你说先别动的时候，节奏就稳了。\n\n这段其实是纯散文。',
    colophon: { displayName: 'FAKE MODEL', modelId: 'spoof-99' },
    highlights: [
      { phrase: '先别动', id: 'E01', hint: '先别动', alt: '也可能是防误删' },
      { phrase: '这段其实', id: 'E99', hint: '不存在' },
      { phrase: '不存在的短语', id: 'E01', hint: '先别动' },
    ],
    signoff: '读档搭档',
  }, {
    byId: input.byId,
    byRef: input.byRef,
    scope: 'public',
    colophon: { displayName: 'Real Model', modelId: 'real-1', basis: 'response', writerRole: 'reviewer-only', generatedAt: '2026-12-23' },
  })
  assert.equal(letter.scope, 'public')
  assert.equal(letter.blocks.length, 2)
  assert.equal(letter.highlights.length, 1)
  assert.equal(letter.highlights[0].quote, raw1)
  assert.equal(letter.colophon.displayName, 'Real Model')
  assert.doesNotMatch(JSON.stringify(letter), /FAKE MODEL|spoof-99/)
  assert.match(aiLetterPlainText(letter), /收工后的便条/)
})

test('runReviewStages defaults aiLetter to full scope (includes I + portraitTraits) and places full letter under Self-observation in Markdown', async () => {
  const stages = []
  let letterPromptUser = ''
  const { body } = await runReviewStages({
    lens: loadLens().text,
    digest,
    lang: 'zh',
    enabled: false,
    includeAiLetter: true,
    writerIdentity: { displayName: 'Host Writer', modelId: 'host-w', host: 'DeepSeek Harness', basis: 'host-selected' },
    parse: JSON.parse,
    onStage: (s, state) => stages.push(`${s}:${state}`),
    complete: async (prompt, stage) => {
      if (stage === 'summary') return JSON.stringify({ title: '先锁后改', summary: '总评', question: '下次呢？' })
      if (stage === 'letter') {
        letterPromptUser = prompt.user
        return {
          text: JSON.stringify({
            title: '一点坦白',
            toneTag: '同行记',
            salutation: '你好，',
            blocks: [
              { kind: 'p', text: '我注意到你一上来就先别动旧目录。' },
              { kind: 'quote', text: '先稳住边界，再动细节。', note: '挺管用。' },
              { kind: 'aside', text: '顺手提醒一句，别忘留收尾。' },
              { kind: 'divider' },
              { kind: 'list', items: ['边界先画清', '验收再放行'] },
            ],
            highlights: [{ phrase: '先别动旧目录', id: 'E01', hint: '先别动' }],
            signoff: '你的搭档',
            ps: '有空再聊。',
          }),
          displayName: 'Verified Letter Model',
          modelId: 'verified-letter-1',
          modelBasis: 'response',
        }
      }
      if (stage === 'I') {
        const traits = Array.from({ length: 10 }, (_, i) => ({
          slot: ['aura', 'taste', 'tell', 'taboo', 'power', 'element', 'compass', 'omen', 'aura', 'taste'][i],
          badge: '原型签',
          title: `展签 ${i + 1}`,
          blurb: `PRIVATE_TRAIT_MARKER ${i + 1}：写得很短的趣味观察。`,
          altRead: '也可能是怕返工',
          evidence: [{ id: 'E01', hint: '先别动' }],
        }))
        traits[0].blurb = 'PRIVATE_TRAIT_MARKER 1：晚上累到有点像焦虑绷紧，仅作猜测。'
        return JSON.stringify({
          cards: [{
            dimension: 'I4.1',
            eventTitle: '先确认范围再继续',
            title: '先封闸再放行',
            body: '面对旧目录时先立下边界再允许修改。',
            perspective: '行为模式',
            signals: ['先设禁区', '控制变更面'],
            judgment: '边界策略清晰。',
            counterHypothesis: '也可能是本次改动风险高。',
            mechanism: '通过前置约束降低认知负荷。',
            evidence: [{ id: 'E01', hint: '先别动' }],
          }],
          portraitTraits: traits,
          advice: [],
          chapterQuestion: '下次还想先画边界吗？',
        })
      }
      return JSON.stringify({
        cards: [{
          dimension: stage + '1.1',
          eventTitle: '先锁住旧目录',
          title: '边界感很稳',
          body: '明确限定了改动范围。',
          judgment: '有据可查。',
          counterHypothesis: '也可能任务本身小。',
          evidence: [{ id: 'E01', hint: '先别动' }],
        }],
      })
    },
  })

  assert.ok(stages.includes('letter:running'))
  assert.ok(stages.includes('letter:done'))
  assert.match(letterPromptUser, /PRIVATE_TRAIT_MARKER/)
  assert.equal(body.aiLetter.scope, 'full')
  assert.equal(body.aiLetter.title, '一点坦白')
  assert.equal(body.aiLetter.blocks.length, 5)
  assert.equal(body.aiLetter.highlights.length, 1)
  assert.equal(body.aiLetter.colophon.displayName, 'Verified Letter Model')
  assert.equal(body.aiLetter.colophon.writerRole, 'reviewer-only')
  assert.equal(body.portraitTraits.length, 8)
  assert.equal(body.portraitTraits[0].hasHealthCue, true)
  assert.equal(body.self[0].perspective, '行为模式')
  assert.deepEqual(body.self[0].signals, ['先设禁区', '控制变更面'])

  const md = toMarkdown({ ...body, meta: { format: 1, lens: '0.5.3', range: '2026-12-01 ~ 2026-12-23', by: 'host-w', sources: ['dsh'], lang: 'zh' } })
  assert.ok(md.indexOf('### AI 的信') > md.indexOf('## 自我观察'))
  assert.match(md, /观展侧影/)

  // Private portraitTraits never leak into includeSelf: false HTML export
  const pubHtml = exportReviewHtml({ meta: { lang: 'zh', generation: { stages: 2 } }, ...body }, { includeSelf: false })
  assert.doesNotMatch(pubHtml, /PRIVATE_TRAIT_MARKER|展签 1/)
})

test('runReviewStages with aiLetterScope=public excludes domain I and places letter above Self-observation in Markdown', async () => {
  let letterPromptUser = ''
  const { body } = await runReviewStages({
    lens: loadLens().text,
    digest,
    lang: 'zh',
    enabled: false,
    includeAiLetter: true,
    aiLetterScope: 'public',
    parse: JSON.parse,
    complete: async (prompt, stage) => {
      if (stage === 'summary') return JSON.stringify({ title: '先锁后改', summary: '总评', question: '下次呢？' })
      if (stage === 'letter') {
        letterPromptUser = prompt.user
        return JSON.stringify({ title: '公开信', body: '只聊协作层。', signoff: '搭档' })
      }
      if (stage === 'I') {
        return JSON.stringify({
          cards: [{ dimension: 'I1.1', eventTitle: 'PRIVATE_I_EVENT', title: 'PRIVATE_I_TITLE', body: 'PRIVATE_I_BODY', judgment: 'j', counterHypothesis: 'c', evidence: [{ id: 'E01', hint: '先别动' }] }],
          portraitTraits: [{ slot: 'aura', title: 'PRIVATE_TRAIT', blurb: 'PRIVATE_BLURB', evidence: [{ id: 'E01', hint: '先别动' }] }],
        })
      }
      return JSON.stringify({
        cards: [{ dimension: stage + '1.1', eventTitle: '先锁住旧目录', title: '边界感很稳', body: '明确限定范围。', judgment: 'j', counterHypothesis: 'c', evidence: [{ id: 'E01', hint: '先别动' }] }],
      })
    },
  })
  assert.doesNotMatch(letterPromptUser, /PRIVATE_/)
  assert.equal(body.aiLetter.scope, 'public')
  const md = toMarkdown({ ...body, meta: { format: 1, lens: '0.5.3', range: '2026-12-01 ~ 2026-12-23', by: 'host-w', sources: ['dsh'], lang: 'zh' } })
  assert.ok(md.indexOf('## AI 的信') < md.indexOf('## 自我观察'))
})

test('generateAiLetterForReview supports on-demand drafting for both full and public scopes', async () => {
  const fullInput = buildAiLetterInput(sampleReview, { scope: 'full' })
  const { letter: fullLetter } = await generateAiLetterForReview({
    letterInput: fullInput,
    lang: 'en',
    writerIdentity: { displayName: 'On Demand Model', modelId: 'od-1', basis: 'host-selected' },
    parse: JSON.parse,
    complete: async () => ({ text: JSON.stringify({ title: 'After closing the tab', body: 'You locked things down first.\n\nSmart move.', signoff: 'Your desk partner' }) }),
  })
  assert.equal(fullLetter.scope, 'full')
  assert.equal(fullLetter.title, 'After closing the tab')
  assert.equal(fullLetter.colophon.displayName, 'On Demand Model')
  assert.equal(fullLetter.blocks.length, 2)

  const pubInput = buildAiLetterInput(sampleReview, { scope: 'public' })
  const { letter: pubLetter } = await generateAiLetterForReview({
    letterInput: pubInput,
    lang: 'en',
    writerIdentity: { displayName: 'On Demand Model', modelId: 'od-1', basis: 'host-selected' },
    parse: JSON.parse,
    complete: async prompt => {
      assert.doesNotMatch(prompt.user, /PRIVATE_/)
      return { text: JSON.stringify({ title: 'Public note', body: 'Shared safely.', signoff: 'Partner' }) }
    },
  })
  assert.equal(pubLetter.scope, 'public')
})

test('normalizePortraitTraits keeps health/label terms, flags hasHealthCue, and enforces 8-card cap', () => {
  const list = normalizePortraitTraits(
    [
      { slot: 'aura', title: 'Valid', blurb: 'Short bold archetype label', evidence: [{ quote: 'q', where: 'w' }] },
      { slot: 'tell', title: 'Possible tension', blurb: 'Looks like anxiety or clinical disorder? Just a guess.', evidence: [{ quote: 'q', where: 'w' }] },
    ],
    ev => ev || [],
    s => String(s || '').trim(),
  )
  assert.equal(list.length, 2)
  assert.equal(list[0].slot, 'aura')
  assert.equal(list[0].hasHealthCue, undefined)
  assert.equal(list[1].slot, 'tell')
  assert.equal(list[1].hasHealthCue, true)
})

test('generateAiLetterForReview retries Stage 2 letterExtras once on failure and recovers gifts', async () => {
  const fullInput = buildAiLetterInput(sampleReview, { scope: 'full' })
  let extrasCalls = 0
  const goodSvg = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M28 40 L38 50 L54 30" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  const { letter } = await generateAiLetterForReview({
    letterInput: fullInput,
    lang: 'zh',
    parse: JSON.parse,
    complete: async (_prompt, stage) => {
      if (stage === 'letterExtras') {
        extrasCalls += 1
        if (extrasCalls === 1) throw new Error('transient-429')
        return { text: JSON.stringify({ gifts: [{ name: '小夜灯', why: '留给熬夜收尾时用。', svg: goodSvg }] }) }
      }
      return { text: JSON.stringify({ title: '灯下收尾', body: '你先把旧目录锁好了。', signoff: '搭档' }) }
    },
  })
  assert.equal(extrasCalls, 2)
  assert.equal(letter.gifts.length, 1)
  assert.equal(letter.gifts[0].name, '小夜灯')
})

test('Plan C: buildAiLetterInputFromDigest buckets chronologically and parallel full letter starts before summary with full totalSteps', async () => {
  const digestLines = [
    '- [用户 #1] 「一月先搭个雏形，看看能不能跑通」 · 2026-01-10 · 会话 1234abcd #1',
    '- [工具事件] ok',
    '- [用户 #2] 「测试通过了，准备收口」 · 2026-12-20 · 会话 5678efgh #1',
  ]
  const input = buildAiLetterInputFromDigest({
    text: digestLines.join('\n'),
    stats: { shareStats: { activeDays: 12, daysSpan: 344, withUserInput: 2, userMessages: 2 } },
  }, { intention: '年底复盘节奏' })
  assert.equal(input.scope, 'full')
  assert.equal(input.count, 2)
  assert.match(input.text, /\[E01\]/)
  assert.match(input.text, /\[E02\]/)
  assert.doesNotMatch(input.text, /工具事件/)
  assert.match(input.text, /年底复盘节奏/)

  const events = []
  const totals = new Set()
  const { body } = await runReviewStages({
    lens: loadLens().text,
    digest: {
      text: digestLines.join('\n'),
      stats: { shareStats: { activeDays: 12, daysSpan: 344, withUserInput: 2, userMessages: 2 } },
    },
    lang: 'zh',
    enabled: false,
    parallel: true,
    includeMemorySpace: true,
    includeAiLetter: true,
    includeFreeReview: true,
    parse: JSON.parse,
    progress: (_d, tot) => totals.add(tot),
    onStage: (s, st) => events.push(`${s}:${st}`),
    complete: async (_prompt, stage) => {
      if (stage === 'H') return JSON.stringify({ cards: [{ dimension: 'H1.1', eventTitle: '一月先搭个雏形，看看能不能跑通', title: '先验后扩的协作者', body: '合成观察正文，先搭雏形验证后再收口。', judgment: '明确提出了先验证要求。', counterHypothesis: '也可能是单次试水。', evidence: [{ quote: '一月先搭个雏形，看看能不能跑通', where: '2026-01-10 · 会话 1234abcd #1' }] }] })
      if (stage === 'summary') return JSON.stringify({ title: '年底收口', summary: '总评', question: '下轮？' })
      if (stage === 'letter') return JSON.stringify({ title: '写给你', blocks: [{ kind: 'p', text: '一月先搭个雏形的时候最踏实。' }], highlights: [{ phrase: '一月先搭个雏形', id: 'E01', hint: '先搭个雏形' }] })
      if (stage === 'letterExtras') return JSON.stringify({ gifts: [] })
      if (stage === 'memory') return JSON.stringify({ headline: '一年', threads: [], drawers: [], scraps: [{ id: 's1', title: '雏形', note: '起步', kind: 'spark', evidence: [{ id: 'E01', hint: '先搭' }] }], openEnds: [] })
      if (stage === 'free') return JSON.stringify({ title: '自由页', cards: [{ type: 'note', title: '试跑', text: '从雏形到收口。' }] })
      return JSON.stringify({ cards: [] })
    },
  })
  assert.deepEqual([...totals], [8])
  assert.ok(events.indexOf('letter:running') < events.indexOf('summary:running'), 'full letter must start in Batch 1 before summary')
  assert.equal(body.aiLetter?.title, '写给你')
  assert.equal(body.aiLetter.scope, 'full')
})
