import test from 'node:test'
import assert from 'node:assert/strict'
import { loadLens, toMarkdown } from '../src/review.js'
import { aiLetterPlainText, aiLetterPrompt, buildAiLetterInput, buildPublicLetterInput, normalizeAiLetter } from '../src/ai-letter.js'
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

test('buildAiLetterInput defaults to full review while scope=public strictly excludes domain I and self fields', () => {
  const full = buildAiLetterInput(sampleReview)
  assert.equal(full.scope, 'full')
  assert.match(full.text, /Locked folder first/)
  assert.match(full.text, /你先划定不可改动范围/)
  assert.match(full.text, /想看清自己和 AI 配合的卡点/)
  assert.match(full.text, /PRIVATE_SELF_TITLE/)
  assert.match(full.text, /PRIVATE_INNER/)
  assert.match(full.text, /PRIVATE_TRAIT/)
  assert.match(full.text, /PRIVATE_LEGACY_LETTER/)
  assert.match(full.text, /PRIVATE_QUESTION/)
  assert.match(full.text, /Try drafting tests first/)

  const pub = buildPublicLetterInput(sampleReview)
  assert.equal(pub.scope, 'public')
  assert.equal(pub.count, 1)
  assert.match(pub.text, /Locked folder first/)
  assert.match(pub.text, /Keep the guardrails/)
  assert.doesNotMatch(pub.text, /PRIVATE_/)
})

test('aiLetterPrompt preserves open free-speech framing with no preset themes and allows bold labels with evidence', () => {
  const prompt = aiLetterPrompt({ contextText: '[E01] 「先别动旧目录」', scope: 'full', lang: 'zh', writerRole: 'reviewer-only' })
  assert.match(prompt.system, /自由发言/)
  assert.match(prompt.system, /不预设|主题、结构、切入点、情绪、节奏、篇幅和收尾完全由你决定/)
  assert.match(prompt.system, /标签可以自然使用/)
  assert.match(prompt.system, /AI 的判断并不准确，请以医生的诊断为准/)
  assert.match(prompt.system, /完整真实记录/)
  assert.doesNotMatch(prompt.system, /灵感切口|严禁|绝不碰/)

  const pubPrompt = aiLetterPrompt({ contextText: '[E01] 「先别动旧目录」', scope: 'public', lang: 'en', writerRole: 'collaborator' })
  assert.match(pubPrompt.system, /English/)
  assert.match(pubPrompt.system, /仅使用公开协作记录/)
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
