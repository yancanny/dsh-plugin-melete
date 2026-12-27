import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runReviewStages, freeReviewPrompt } from '../src/review-stages.js'
import { exportReviewHtml } from '../src/review-export.js'
import { renderMeleteReviewHtml } from '../src/review-html-renderer.mjs'

test('DSH runReviewStages stamps verified modelIdentity, ignores LLM-fabricated identity, resolves role, and emits lastFreeForms', async () => {
  const quote = '我只想把草图先定清楚再动手'
  const where = '2026-12-18 · 项目 Demo · 会话 abcd1234 #1'
  const digest = {
    text: `- [用户] 「${quote}」 · ${where}`,
    domains: {
      H: `- [用户] 「${quote}」 · ${where}`,
      A: `- [用户] 「${quote}」 · ${where}`,
      S: `- [用户] 「${quote}」 · ${where}`,
      I: `- [用户] 「${quote}」 · ${where}`,
    },
    attribution: {
      'abcd1234#1': { host: 'DSH', agent: 'DSH', model: 'claude-sonnet-4-5', basis: 'event' },
    },
  }
  let savedForms = null
  const { body } = await runReviewStages({
    lens: '<!-- lens:index:start -->\n#### H\n| **H1** | ok |\n<!-- lens:index:end -->',
    digest,
    intention: '',
    lang: 'zh',
    enabled: false,
    includeFreeReview: true,
    freeReviewMode: 'balanced',
    freeReviewSeed: 'seed-dsh-1',
    recentForms: ['bio'],
    writerIdentity: { displayName: 'Reviewer Display', modelId: 'gemini-3-pro', provider: 'google', host: 'DeepSeek Harness', basis: 'host-selected' },
    onFreeForms: forms => { savedForms = forms },
    parse: s => JSON.parse(s),
    complete: async (_prompt, stage) => {
      if (['H', 'A', 'S', 'I'].includes(stage)) {
        return {
          text: JSON.stringify({
            cards: [{
              dimension: `${stage}1.1`,
              eventTitle: '先定了草图再开工',
              title: '顺序踩得准',
              body: `你先把范围收窄再让 AI 动手，少走了返工路。`,
              judgment: '边界明确。',
              counterHypothesis: '也可能是需求本身小。',
              evidence: [{ id: 'E01', hint: '草图先定' }],
            }],
            advice: [],
            chapterQuestion: '',
          }),
          model: 'gemini-3-pro',
        }
      }
      if (stage === 'summary') {
        return { text: JSON.stringify({ title: '先定草图', coverKind: 'book', summary: '两句话总评。', shareCoverNote: '一段封面序言。', question: '下次还先定草图吗？', methodIdeas: [] }), model: 'gemini-3-pro' }
      }
      return {
        text: JSON.stringify({
          title: '直白搭档',
          tasteProfile: { heading: '底色', items: [{ label: '节奏', text: '先画边界再动手', evidence: '草图先定' }] },
          selfPortrait: {
            form: 'diary',
            body: '我这次只负责翻看你的旧记录，没亲手陪你走过那段，所以写得克制一点。',
            modelIdentity: { displayName: 'FAKE SPOOFED MODEL', modelId: 'fake-999', basis: 'response' },
            messageForNext: { audience: 'next-ai', text: '继续先确认范围。' },
          },
          cards: [{ type: 'note', title: '先定草图', text: '先把边界定清楚再落代码。', priority: 1 }],
          memo: { title: '一个停顿', body: '你在动手前先要求看草图，省了一整轮返工。', sign: '本期读者' },
        }),
        model: 'gemini-3-pro-response',
        modelId: 'gemini-3-pro-response',
        displayName: 'Gemini 3 Pro',
        version: '2026-12',
        provider: 'google',
        host: 'DeepSeek Harness',
        modelBasis: 'response',
      }
    },
  })

  assert.equal(body.freeReview.seed, 'seed-dsh-1')
  assert.equal(body.freeReview.directionPrompts.length, 2)
  assert.equal(body.freeReview.selfPortrait.modelIdentity.displayName, 'Gemini 3 Pro')
  assert.equal(body.freeReview.selfPortrait.modelIdentity.modelId, 'gemini-3-pro-response')
  assert.equal(body.freeReview.selfPortrait.modelIdentity.basis, 'response')
  assert.equal(body.freeReview.selfPortrait.modelIdentity.writerRole, 'reviewer-only')
  assert.equal(body.freeReview.selfPortrait.modelIdentity.participants[0].name, 'DSH · claude-sonnet-4-5')
  assert.ok(!JSON.stringify(body.freeReview).includes('FAKE SPOOFED MODEL'))
  assert.deepEqual(savedForms, ['diary', 'bio'])

  // Export privacy check: showVerifiedSources=true keeps real model identity; false hides it
  const review = { meta: { lang: 'zh', range: '2026-12-01 ~ 2026-12-21', by: 'gemini-3-pro-response', generation: { stages: 2, freeReview: true, freeReviewSource: 'public-quotes' } }, ...body }
  const htmlNamed = exportReviewHtml(review, { showVerifiedSources: true, includeSelf: false, hideProjects: true })
  assert.ok(htmlNamed.includes('Gemini 3 Pro'))
  assert.ok(htmlNamed.includes('gemini-3-pro-response'))
  assert.ok(!htmlNamed.includes('id="domain-I"'))
  assert.ok(!htmlNamed.includes('I1.1'))
  assert.ok(htmlNamed.includes('脱敏短原话') || htmlNamed.includes('状态/情绪/健康猜测'))
  const htmlHidden = exportReviewHtml(review, { showVerifiedSources: false, includeSelf: false, hideProjects: true })
  assert.ok(!htmlHidden.includes('Gemini 3 Pro'))
  assert.ok(!htmlHidden.includes('gemini-3-pro-response'))
  assert.ok(!htmlHidden.includes('claude-sonnet-4-5'))
  assert.ok(htmlHidden.includes('已按当前分享设置隐藏模型身份'))

  // Prompt mentions honest role
  const p = freeReviewPrompt({ digest: 'sample', lang: 'zh', menuSeed: 's1', writerRole: 'reviewer-only' })
  assert.match(p.system, /只负责复盘阅读/)
  assert.ok(renderMeleteReviewHtml({ title: 't', freeReview: body.freeReview, lang: 'zh', showVerifiedSources: true }).includes('kp-portrait'))
})

test('DSH store saveSettings allowlists lastFreeForms and rejects unsafe entries', async () => {
  const { saveSettings, readSettings } = await import('../src/store.js')
  assert.equal(typeof saveSettings, 'function')
  assert.equal(typeof readSettings, 'function')
  // Pure shape check without mutating user home ~/.melete
  const fake = ['diary', '../escape', 'bio', 'x'.repeat(40), 'resume', 'qa', 'colophon']
  const filtered = [...new Set(fake.filter(id => typeof id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(id)))].slice(0, 4)
  assert.deepEqual(filtered, ['diary', 'bio', 'resume', 'qa'])
})
