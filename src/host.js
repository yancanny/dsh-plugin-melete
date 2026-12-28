// License notice: Author-owned code from v0.4.0 is MITNC-1.1 (see LICENSE); prior contributions co-authored by Clever530 (3d9100a / 7d23309) remain Apache-2.0 (see LICENSE-APACHE-2.0 & NOTICE) with subsequent modifications noted per Apache-2.0 §4(b).
import { createPluginUpdates } from './plugin-updates.mjs'
import { isStaticHtml } from './static-html.mjs'
// Melete 的主机半侧：在 DSH 自己的本地服务器上注册 /melete 路由，给页面读写 ~/.melete。
// 版本检查仅查询公开发行元数据。只有"开始复盘"时，才把摘要交给你在 DSH 里选的模型。
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDigestAsync, queryContext, redact } from './digest.js'
import { extractJson, loadLens, reviewMaxims, toMarkdown } from './review.js'
import { formatFailureDetail, generateAiLetterForReview, generateMemorySpaceForReview, runReviewStages } from './review-stages.js'
import { exportReviewHtml } from './review-export.js'
import { buildAiLetterInput } from './ai-letter.js'
import { buildMemoryInputFromReview, sanitizeMemoryEdits } from './memory-space.js'
import { buildCoverMeta, deriveParticipantsFromAttribution, formatDateInTimeZone, yearInTimeZone } from './free-review.mjs'
import { ROOT, SAFE_FILENAME, SHARES, deleteAll, deleteReview, listReviews, readReview, readSettings, revealInFinder, saveReview, saveSettings, saveShareFile, updateReviewAiLetter, updateReviewMemory, updateReviewMemoryEdits, updateReviewStatue, writeDiagnostics } from './store.js'

export const name = 'dsh-plugin-melete'
const PLUGIN_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const updates = createPluginUpdates(fileURLToPath(new URL('../', import.meta.url)), 'npm')
const VERSION = updates.version
const RELEASE = '2026.12.23 · Mneme Pro'
const EDITION = 'Mneme Pro'
const ASSETS_DIR = join(PLUGIN_DIR, 'assets')
const CHANGELOG_LANGS = ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt']

export function readChangelogs(rootDir = PLUGIN_DIR) {
  const map = {}
  try {
    const enFile = join(rootDir, 'CHANGELOG.md')
    if (existsSync(enFile)) map.en = readFileSync(enFile, 'utf8').trim()
  } catch {}
  for (const code of CHANGELOG_LANGS) {
    try {
      const file = join(rootDir, 'changelog', `${code}.md`)
      if (existsSync(file)) map[code] = readFileSync(file, 'utf8').trim()
    } catch {}
  }
  return map
}

/** 安全探测 DSH 全部已注册 provider 下的模型列表（并发全异步兜底，单渠道失败不阻断其他渠道）。 */
export async function availableModels(ctx, info = modelInfo(ctx)) {
  try {
    const llm = ctx?.get?.('llm')
    if (typeof llm?.listModels !== 'function') return []

    const providers = []
    const seenProviders = new Set()
    const addProvider = (id, name) => {
      const pid = typeof id === 'string' ? id.trim() : ''
      if (!pid || seenProviders.has(pid)) return
      seenProviders.add(pid)
      const pname = typeof name === 'string' && name.trim() ? name.trim() : pid
      providers.push({ id: pid, name: pname })
    }

    if (typeof llm?.listProviders === 'function') {
      const rawProviders = await Promise.resolve(llm.listProviders()).catch(() => null)
      if (Array.isArray(rawProviders)) {
        for (const item of rawProviders) {
          if (typeof item === 'string') addProvider(item, item)
          else if (item && typeof item === 'object') addProvider(item.id ?? item.provider, item.name ?? item.label)
        }
      }
    }
    addProvider(info?.provider, info?.provider)
    if (providers.length === 0) return []

    const settled = await Promise.all(providers.map(async entry => {
      const res = await Promise.resolve(llm.listModels(entry.id)).catch(() => null)
      const raw = Array.isArray(res) ? res : Array.isArray(res?.models) ? res.models : []
      return { entry, raw }
    }))

    const seen = new Set()
    const collected = []
    for (const { entry, raw } of settled) {
      for (const item of raw) {
        const provider = (typeof item?.provider === 'string' && item.provider.trim()) || entry.id
        const model = typeof item?.model === 'string' ? item.model.trim() : (typeof item?.id === 'string' ? item.id.trim() : '')
        if (!provider || !model) continue
        const key = `${provider}/${model}`
        if (seen.has(key)) continue
        seen.add(key)
        const rawLabel = (typeof item?.label === 'string' && item.label.trim())
          || (typeof item?.name === 'string' && item.name.trim())
          || ''
        collected.push({ provider, providerName: entry.name || provider, model, rawLabel })
      }
    }

    const multiProvider = new Set(collected.map(item => item.provider)).size > 1
    return collected.map(({ provider, providerName, model, rawLabel }) => {
      let label
      if (!rawLabel) {
        label = `${providerName} · ${model}`
      } else if (multiProvider && providerName && !rawLabel.toLowerCase().includes(providerName.toLowerCase())) {
        label = `${providerName} · ${rawLabel}`
      } else {
        label = rawLabel
      }
      return { provider, model, label }
    })
  } catch {
    return []
  }
}

/** 读取 DSH 当前选择的模型（和对话里用的是同一个）。 */
function modelInfo(ctx) {
  try {
    const selection = ctx.get('agentDefaultModel')?.currentSelection()
    if (!ctx.get('llm') || !selection?.provider || !selection?.model) return null
    return { provider: selection.provider, model: selection.model }
  } catch {
    return null
  }
}

function approxTokens(s) {
  const str = String(s || '')
  let cjk = 0
  for (let i = 0; i < str.length; i++) if (str.charCodeAt(i) > 0x2e80) cjk++
  return Math.max(1, Math.round(cjk * 0.65 + (str.length - cjk) * 0.28))
}

async function callModel(ctx, { system, user, maxTokens, signal, info = modelInfo(ctx) }) {
  if (!info) throw new Error('no-model')
  const llm = ctx.get('llm')
  let modelMeta = { label: '', id: info.model || '', version: '' }
  // 思考用最低档：复盘需要的是写作，不是长推理；把输出额度留给正文
  const call = await llm.prepareCall({ provider: info.provider, model: info.model, maxTokens }, signal, (controls, model) => {
    if (model && typeof model === 'object') {
      modelMeta = {
        label: typeof model.label === 'string' ? model.label : (typeof model.name === 'string' ? model.name : ''),
        id: typeof model.id === 'string' && model.id ? model.id : (info.model || ''),
        version: typeof model.version === 'string' ? model.version : '',
      }
    }
    const effort = model?.reasoning?.efforts?.[0]?.id
    return { ...controls, ...(effort === undefined ? {} : { reasoningEffort: effort }) }
  })
  let text = ''
  const seen = {}
  let finish = ''
  let rawUsage = null
  let responseModel = ''
  for await (const chunk of call.stream({
    ...call.config,
    system,
    messages: [{ role: 'user', content: [{ type: 'text', text: user }], source: { kind: 'dsh-plugin-melete' } }],
    signal,
  })) {
    seen[chunk.type] = (seen[chunk.type] ?? 0) + 1
    if (typeof chunk.model === 'string' && chunk.model.trim()) responseModel = chunk.model.trim()
    else if (typeof chunk.response?.model === 'string' && chunk.response.model.trim()) responseModel = chunk.response.model.trim()
    if (chunk.type === 'text-delta') text += chunk.text
    else if (chunk.type === 'usage' && chunk.usage) rawUsage = chunk.usage
    else if (chunk.type === 'finish') {
      finish = chunk.reason?.kind ?? ''
      if (typeof chunk.reason?.model === 'string' && chunk.reason.model.trim()) responseModel = chunk.reason.model.trim()
      if (['error', 'aborted'].includes(finish)) {
        if (signal?.aborted) throw Object.assign(new Error('aborted'), { name: 'AbortError' })
        const failure = chunk.reason?.failure
        const err = new Error('model-failed')
        if (Number.isInteger(failure?.status)) err.httpStatus = failure.status
        if (typeof failure?.code === 'string' && failure.code.trim()) err.diagCode = failure.code.trim()
        else err.diagCode = finish === 'aborted' ? 'model-aborted' : 'model-failed'
        throw err
      }
    }
  }
  const inTok = Number(rawUsage?.inputTokens) || 0
  const cacheRead = Number(rawUsage?.cacheReadTokens) || 0
  const cacheWrite = Number(rawUsage?.cacheWriteTokens) || 0
  const outTok = Number(rawUsage?.outputTokens) || 0
  const totalTok = Number(rawUsage?.totalTokens) || (inTok + cacheRead + cacheWrite + outTok)
  const usage = totalTok > 0
    ? { inputTokens: inTok, cacheReadTokens: cacheRead, cacheWriteTokens: cacheWrite, outputTokens: outTok, totalTokens: totalTok, estimated: false }
    : (() => {
        const ei = approxTokens(system) + approxTokens(user)
        const eo = approxTokens(text)
        return { inputTokens: ei, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: eo, totalTokens: ei + eo, estimated: true }
      })()
  return {
    text,
    model: responseModel || modelMeta.id || info.model,
    modelId: responseModel || modelMeta.id || info.model,
    displayName: modelMeta.label || responseModel || modelMeta.id || info.model,
    version: modelMeta.version || '',
    provider: info.provider || '',
    host: 'DeepSeek Harness',
    modelBasis: responseModel ? 'response' : (info.model ? 'host-selected' : 'platform-only'),
    usage,
    diag: { chunks: seen, finish, textLength: text.length },
  }
}

/** 同一时间只跑一次复盘；状态放在内存里，页面轮询读取。detail 仅携带可安全公开的失败阶段、状态码或错误码。 */
const job = { state: 'idle', error: '', detail: '', reviewId: '', startedAt: 0, stats: null, usage: null, reading: null, stages: null }

/** 当前复盘的中断控制器与代际编号：页面点「中断复盘」时调用 /cancel，阻断旧任务的迟到回复与落盘。 */
let jobAbort = null
let activeRunId = 0

/**
 * 把页面传来的回看范围换成起止时间。
 * kind：days（7/30/90/365 天）、all（全部）、year（按年份）、custom（手选 from~to，含当天）。
 */
export function parseRange(r, now = Date.now()) {
  const ref = new Date(now)
  const curYear = ref.getFullYear()
  const isJanFeb = ref.getMonth() < 2
  const makeRecentRange = () => ({
    kind: 'recent_ytd',
    year: curYear,
    since: new Date(`${curYear}-01-01T00:00:00`).getTime(),
    until: now,
    label: `${curYear} 年以来近况`,
  })
  if (!r || typeof r !== 'object') {
    const y = isJanFeb ? curYear - 1 : curYear
    const since = new Date(`${y}-01-01T00:00:00`).getTime()
    const until = Math.min(new Date(`${y}-12-31T23:59:59.999`).getTime(), now)
    return { kind: 'year', year: y, since, until, label: `${y} 年`, recentRange: isJanFeb ? makeRecentRange() : null }
  }
  if (r.kind === 'all') return { kind: 'all', days: null, since: 0, until: now, label: '全部记录', recentRange: null }
  if (r.kind === 'year') {
    const y = Number(r.year)
    if (!Number.isInteger(y) || y < 2000 || y > 2100) return null
    const since = new Date(`${y}-01-01T00:00:00`).getTime()
    const until = Math.min(new Date(`${y}-12-31T23:59:59.999`).getTime(), now)
    const includeRecent = Boolean(r.includeRecentYtd && isJanFeb && y === curYear - 1)
    return { kind: 'year', year: y, since, until, label: `${y} 年`, recentRange: includeRecent ? makeRecentRange() : null }
  }
  if (r.kind === 'custom') {
    const ok = /^\d{4}-\d{2}-\d{2}$/
    if (!ok.test(String(r.from)) || !ok.test(String(r.to))) return null
    const since = new Date(`${r.from}T00:00:00`).getTime()
    const until = Math.min(new Date(`${r.to}T23:59:59.999`).getTime(), now)
    if (!Number.isFinite(since) || !Number.isFinite(until) || since > until) return null
    return { kind: 'custom', days: null, since, until, label: `${r.from} 至 ${r.to}`, recentRange: null }
  }
  const n = Number(r.days)
  if (![7, 30, 90, 365].includes(n)) return null
  return { kind: 'days', days: n, since: now - n * 86400000, until: now, label: n === 365 ? '最近 1 年' : `最近 ${n} 天`, recentRange: null }
}

const dayText = ms => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function runReview(ctx, { range, intention, lang, modelOverride = null, memorySpaceEnabled = true, freeReviewEnabled = true, aiLetterEnabled = true, freeReviewMode = 'balanced', recentForms = [] }) {
  const runId = ++activeRunId
  const controller = new AbortController()
  jobAbort = controller
  const isActive = () => runId === activeRunId && !controller.signal.aborted
  let currentStage = 'reading'
  Object.assign(job, { state: 'reading', error: '', detail: '', reviewId: '', startedAt: Date.now(), stats: null, usage: null, progress: null, reading: null, stages: null })
  const counts = {}
  let readingBase = 0
  const reportReading = ({ phase = 'reading', done = 0, total = 0 } = {}) => {
    if (!isActive()) return
    job.reading = phase === 'scanning'
      ? { phase, done: readingBase, total: readingBase }
      : { phase, done: readingBase + done, total: readingBase + total }
  }
  try {
    const enabled = true
    const digest = await buildDigestAsync({ since: range.since, until: range.until, label: range.label, maxChars: 60000, onProgress: reportReading, signal: controller.signal })
    if (!isActive()) return
    job.stats = digest.stats
    if (digest.stats.withUserInput === 0) throw new Error('no-records')
    let recentDigest = null
    if (range.recentRange) {
      readingBase = job.reading?.total || 0
      recentDigest = await buildDigestAsync({ since: range.recentRange.since, until: range.recentRange.until, label: range.recentRange.label, maxChars: 12000, onProgress: reportReading, signal: controller.signal })
    }
    if (!isActive()) return
    const recentUpdate = range.recentRange ? (() => {
      const rStart = dayText(range.recentRange.since)
      const rEnd = dayText(range.recentRange.until)
      const rs = recentDigest?.stats || {}
      const count = Number(rs.withUserInput || 0)
      const msgs = Number(rs.userMessages || 0)
      const isZh = String(lang || 'zh').startsWith('zh')
      return {
        year: range.recentRange.year,
        isolated: true,
        range: `${rStart} ~ ${rEnd}`,
        stats: {
          sessions: Number(rs.sessions || 0),
          withUserInput: count,
          userMessages: msgs,
          earliest: rs.earliest || null,
          latest: rs.latest || null,
        },
        summary: count > 0
          ? (isZh
            ? `${range.recentRange.year} 年以来（${rStart} 至 ${rEnd}）共记录 ${count} 段含用户发言的对话（${msgs} 条发言）。该段近况独立统计，不计入 ${range.year} 主年度判断。`
            : `Since ${rStart} through ${rEnd}, ${count} sessions (${msgs} messages) were recorded in ${range.recentRange.year}. Kept separate from the ${range.year} annual review.`)
          : (isZh
            ? `${range.recentRange.year} 年以来（${rStart} 至 ${rEnd}）暂未发现含用户发言的记录。`
            : `No user sessions recorded yet in ${range.recentRange.year} (${rStart} to ${rEnd}).`),
      }
    })() : null
    const lens = loadLens()
    const info = modelOverride || modelInfo(ctx)
    if (!info) throw new Error('no-model')
    if (!isActive()) return
    currentStage = 'writing'
    job.state = 'writing'
    job.reading = null
    const startRangePreview = `${range.since > 0 ? dayText(range.since) : (digest.stats.earliest || dayText(range.until))} ~ ${dayText(range.until)}`
    job.stages = { H: 'queued', A: 'queued', S: 'queued', I: 'queued', ...(memorySpaceEnabled ? { memory: 'queued' } : {}), summary: 'queued', ...(aiLetterEnabled ? { letter: 'queued' } : {}), ...(freeReviewEnabled ? { free: 'queued' } : {}) }
    const id = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '-').slice(0, 19) + '-' + randomBytes(3).toString('hex')
    const { body, completions, freeReviewSource } = await runReviewStages({
      lens: lens.text, digest, intention, lang, enabled, includeMemorySpace: memorySpaceEnabled, includeFreeReview: freeReviewEnabled, includeAiLetter: aiLetterEnabled, freeReviewMode, freeReviewSeed: id, recentForms, rangeLabel: startRangePreview,
      writerIdentity: {
        displayName: info.label || info.model,
        modelId: info.model,
        provider: info.provider || '',
        host: 'DeepSeek Harness',
        basis: info.model ? 'host-selected' : 'platform-only',
      },
      onFreeForms: nextForms => { void saveSettings({ lastFreeForms: nextForms }).catch(() => {}) },
      parallel: true, signal: controller.signal,
      complete: (prompt, stage) => callModel(ctx, { ...prompt, info, maxTokens: stage === 'letterExtras' ? 3200 : 8500, signal: controller.signal }),
      parse: extractJson, maximBank: enabled ? reviewMaxims(lang) : [],
      progress: (done, total) => { if (isActive()) job.progress = { done, total } },
      onDomain: (domain, count) => { counts[domain] = count },
      onStage: (stage, state) => { if (isActive() && job.stages) job.stages[stage] = state },
    })
    if (!isActive()) return
    currentStage = 'saving'
    job.state = 'saving'
    const model = info.model
    const usage = completions.reduce((total, { usage: value }) => {
      for (const key of ['inputTokens', 'outputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'totalTokens']) {
        total[key] = (total[key] || 0) + (value[key] || 0)
      }
      total.estimated ||= value.estimated
      return total
    }, { estimated: false })
    const now = new Date()
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch { return '' } })()
    const end = dayText(range.until)
    const start = range.since > 0 ? dayText(range.since) : (digest.stats.earliest || end)
    const createdDateLocal = formatDateInTimeZone(now, tz)
    const createdYearLocal = yearInTimeZone(now, tz)
    const rangeStr = `${start} ~ ${end}`
    const coverInfo = buildCoverMeta({ meta: { rangeKind: range.kind, year: range.year ?? null, days: range.days ?? null, range: rangeStr, rangeBounds: { since: range.since, until: range.until }, createdAt: now.toISOString(), timezone: tz, createdDateLocal, createdYearLocal } }, lang)
    const review = {
      meta: {
        format: 1, id, createdAt: now.toISOString(), timezone: tz, createdDateLocal, createdYearLocal, coverDate: coverInfo.subtitleDate,
        lens: `melete-official@${lens.version}`, range: rangeStr,
        days: range.days, year: range.year ?? null, rangeKind: range.kind, rangeBounds: { since: range.since, until: range.until }, by: model, sources: ['dsh'], lang, intention: intention || '', plugin: VERSION,
        stats: digest.stats, usage, shareStats: digest.stats.shareStats, rhythm: digest.stats.rhythm,
        rhythmDetail: digest.stats.rhythmDetail ?? null,
        toolbox: digest.stats.toolbox ?? null, publicShareCover: true, generation: { stages: 2, highlightsAndMaxims: enabled, freeReview: freeReviewEnabled, ...(freeReviewSource ? { freeReviewSource } : {}) },
      },
      ...body,
      ...(recentUpdate ? { recentUpdate } : {}),
    }
    if (!isActive()) return
    const saveFn = ctx.get('meleteSaveReview') || saveReview
    try {
      await saveFn(review, toMarkdown(review))
    } finally {
      if (!isActive()) await deleteReview(id).catch(() => {})
    }
    if (!isActive()) return
    Object.assign(job, { state: 'done', reviewId: id, usage, detail: '', reading: null, stages: null })
  } catch (err) {
    if (!isActive()) return
    const known = ['no-records', 'empty-review', 'no-model'].includes(err?.message)
    const error = known ? err.message : 'bad-output'
    const detail = known ? '' : formatFailureDetail(err, { stage: currentStage })
    await writeDiagnostics({ at: new Date().toISOString(), error, detail, progress: job.progress, counts }).catch(() => {})
    if (!isActive()) return
    Object.assign(job, { state: 'error', error, detail, reading: null, stages: null })
  } finally {
    if (jobAbort === controller) jobAbort = null
  }
}

function json(res, status, body) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

async function readBody(req, limit = 10 * 1024 * 1024) {
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw Object.assign(new Error('body too large'), { status: 413 })
    chunks.push(chunk)
  }
  if (chunks.length === 0) return {}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

/** 当前 WebServer 提供已认证的 Peer，旧版仍使用连接检查。 */
function requestRejection(ctx, req, peer) {
  const connection = ctx.get('connection')
  if (peer || typeof connection?.admit === 'function') return peer?.principal?.kind === 'owner' ? 0 : 403
  if (typeof connection?.requestRejection !== 'function') return 403
  return connection.requestRejection({ headers: req.headers })
}

async function route(ctx, req, res) {
  const url = new URL(req.url, 'http://local')
  const path = url.pathname.replace(/^\/melete/, '') || '/'
  const method = req.method || 'GET'

  if (method === 'GET' && path === '/state') {
    const info = modelInfo(ctx)
    const changelogs = readChangelogs()
    let lensVersion = ''
    try { lensVersion = loadLens().version } catch { /* 图谱缺失时页面会提示 */ }
    return json(res, 200, {
      version: VERSION,
      release: RELEASE,
      packageName: name,
      platform: process.platform,
      updateChannel: updates.channel,
      updateKey: updates.key,
      edition: EDITION,
      host: 'DSH',
      lensVersion,
      framework: { id: 'melete-lens', name: { zh: '照见图谱', en: 'Lens', ko: '조견 도표' }, version: lensVersion },
      changelog: changelogs.en || '',
      changelogs,
      dataDir: ROOT,
      model: info?.model ?? null,
      modelProvider: info?.provider ?? null,
      models: await availableModels(ctx, info),
      settings: await readSettings(),
      reviews: await listReviews(),
      job,
    })
  }
  if (method === 'GET' && path.startsWith('/asset/')) {
    const filename = path.replace(/^\/asset\//, '')
    const ALLOWED = new Set([
      'xinjiang-01-fir-forest.jpg',
      'xinjiang-02-moon-bay.jpg',
      'xinjiang-03-foggy-lake.jpg',
      'xinjiang-04-autumn-lake.jpg',
    ])
    if (filename.startsWith('sculptures/') && /^sculptures\/[a-z0-9-]{1,40}\.mesh\.gz$/.test(filename)) {
      const file = join(ASSETS_DIR, filename)
      if (!existsSync(file)) return json(res, 404, { error: 'file-not-found' })
      const buf = readFileSync(file)
      res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=86400' })
      return res.end(buf)
    }
    if (!ALLOWED.has(filename)) return json(res, 404, { error: 'not-found' })
    const file = join(ASSETS_DIR, filename)
    if (!existsSync(file)) return json(res, 404, { error: 'file-not-found' })
    const buf = readFileSync(file)
    res.writeHead(200, {
      'Content-Type': 'image/jpeg',
      'Content-Length': buf.length,
      'Cache-Control': 'public, max-age=86400',
    })
    return res.end(buf)
  }
  if (method === 'GET' && path === '/context') {
    const where = url.searchParams.get('where') || ''
    const report = await readReview(url.searchParams.get('id'))
    const cards = [...(report?.mirrors || []), ...(report?.ai_side?.mirrors || []), ...(report?.society || []),
      ...(report?.self || []), ...(Array.isArray(report?.inner) ? report.inner : []), ...Object.values(report?.tooling || {}).filter(Boolean)].filter(Boolean)
    const quote = cards.flatMap(card => card.evidence || []).find(entry => entry.where === where)?.quote
    if (!quote || !where || where.length > 1000) return json(res, 200, { found: false })
    const savedBounds = report.meta?.rangeBounds
    const dates = /^(\d{4}-\d{2}-\d{2}) ~ (\d{4}-\d{2}-\d{2})$/.exec(report.meta?.range || '')
    const since = savedBounds?.since ?? (dates ? Date.parse(dates[1] + 'T00:00:00') : 0)
    const savedAt = Date.parse(report.meta?.createdAt)
    const endOfDay = dates ? Date.parse(dates[2] + 'T23:59:59.999') : Infinity
    const until = savedBounds?.until ?? Math.min(endOfDay, Number.isFinite(savedAt) ? savedAt : Infinity)
    const result = queryContext({ where, since, until })
    const target = result.items?.find(item => item.isTarget)
    const expected = redact(quote).replace(/\s+/g, ' ').replace(/[…]+$/, '').trim()
    if (!target || target.seq !== result.targetSeq || !expected || !target.text.replace(/\s+/g, ' ').includes(expected)) {
      return json(res, 200, { found: true, items: [{ who: '摘录', text: redact(quote), isTarget: true, seq: '' }] })
    }
    return json(res, 200, { found: true, items: result.items })
  }
  if (method === 'GET' && path === '/review') {
    const review = await readReview(url.searchParams.get('id'))
    return review ? json(res, 200, review) : json(res, 404, { error: 'not-found' })
  }
  if (method === 'GET' && path === '/sculptures') {
    const file = join(ASSETS_DIR, 'sculptures', 'manifest.json')
    if (!existsSync(file)) return json(res, 200, { items: [] })
    return json(res, 200, JSON.parse(readFileSync(file, 'utf8')))
  }
  if (method === 'GET' && path === '/job') return json(res, 200, job)
  if (method === 'POST' && path === '/cancel') {
    if (!['reading', 'writing', 'saving'].includes(job.state)) return json(res, 409, { error: 'not-running' })
    activeRunId++
    const controller = jobAbort
    jobAbort = null
    if (controller) controller.abort()
    Object.assign(job, { state: 'cancelled', error: '', detail: '', reviewId: '', reading: null, stages: null })
    return json(res, 200, { ok: true })
  }
  if (method === 'POST' && path === '/review') {
    if (['reading', 'writing', 'saving'].includes(job.state)) return json(res, 409, { error: 'busy' })
    const body = await readBody(req)
    const range = parseRange(body.range)
    if (!range) return json(res, 400, { error: 'bad-range' })
    const intention = typeof body.intention === 'string' ? body.intention.slice(0, 500) : ''
    const lang = typeof body.lang === 'string' ? body.lang : 'en'
    const modelOverride = body.model && typeof body.model === 'object'
      ? (await availableModels(ctx)).find(({ provider, model }) => provider === body.model.provider && model === body.model.model)
      : null
    if (body.model && !modelOverride) return json(res, 400, { error: 'no-model' })
    const savedSettings = await readSettings()
    const memorySpaceEnabled = typeof body.memorySpace === 'boolean' ? body.memorySpace : savedSettings.enableMemorySpace !== false
    const freeReviewEnabled = typeof body.freeReview === 'boolean' ? body.freeReview : savedSettings.enableFreeReview !== false
    const aiLetterEnabled = typeof body.aiLetter === 'boolean' ? body.aiLetter : savedSettings.enableAiLetter !== false
    const freeReviewMode = (body.freeReviewMode === 'flagship' || body.freeReviewMode === 'balanced') ? body.freeReviewMode : (savedSettings.freeReviewMode === 'flagship' ? 'flagship' : 'balanced')
    void runReview(ctx, { range, intention, lang, modelOverride, memorySpaceEnabled, freeReviewEnabled, aiLetterEnabled, freeReviewMode, recentForms: Array.isArray(savedSettings.lastFreeForms) ? savedSettings.lastFreeForms : [] })
    return json(res, 202, { ok: true })
  }
  if (method === 'POST' && path === '/check-update') {
    const { mode } = await readBody(req) || {}
    if (mode !== 'manual' && mode !== 'auto') return json(res, 400, { error: 'bad-update-mode' })
    if (mode === 'auto' && (await readSettings()).checkUpdatesOnOpen !== true) return json(res, 200, { status: 'disabled' })
    return json(res, 200, await updates.check(mode))
  }
  if (method === 'POST' && path === '/settings') return json(res, 200, await saveSettings(await readBody(req)))
  if (method === 'POST' && path === '/review/statue') {
    const body = await readBody(req)
    const manifestPath = join(ASSETS_DIR, 'sculptures', 'manifest.json')
    const ids = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')).items.map(item => item.id) : []
    if (!ids.includes(body.statueId)) return json(res, 400, { error: 'bad-statue' })
    return (await updateReviewStatue(body.id, body.statueId)) ? json(res, 200, { ok: true, statueId: body.statueId }) : json(res, 404, { error: 'not-found' })
  }
  if (method === 'POST' && path === '/review/letter') {
    const body = await readBody(req)
    const review = await readReview(body?.id)
    if (!review || review.format === 'markdown' || review.meta?.generation?.stages !== 2) return json(res, 404, { error: 'not-found' })
    const scope = body?.scope === 'public' ? 'public' : 'full'
    const rhythmStats = review.meta?.stats || review.meta?.shareStats || null
    const letterInput = buildAiLetterInput(review, { scope, rhythmStats })
    if (!letterInput.text) return json(res, 400, { error: 'no-records' })
    const info = modelInfo(ctx)
    if (!info) return json(res, 400, { error: 'no-model' })
    const lang = typeof body?.lang === 'string' ? body.lang : (review.meta?.lang || 'en')
    const attribMap = {}
    for (const card of [...(review.ai_side?.mirrors || [])]) {
      for (const ev of (card?.evidence || [])) {
        if (ev?.identity?.model || ev?.identity?.agent) attribMap[String(ev.where || Math.random())] = ev.identity
      }
    }
    const participants = deriveParticipantsFromAttribution(attribMap)
    const moodHint = scope === 'full'
      ? [
        ...(Array.isArray(review.self) ? review.self : []).filter(c => /^I[1-2]/i.test(String(c?.dimension || ''))).slice(0, 2).map(c => c.title || c.eventTitle || ''),
        ...(Array.isArray(review.portraitTraits) ? review.portraitTraits : []).slice(0, 2).map(t => t?.title || ''),
      ].filter(Boolean).join('；')
      : ''
    try {
      const { letter } = await generateAiLetterForReview({
        letterInput,
        lang,
        writerIdentity: {
          displayName: info.label || info.model,
          modelId: info.model,
          provider: info.provider || '',
          host: 'DeepSeek Harness',
          basis: info.model ? 'host-selected' : 'platform-only',
        },
        participants,
        rangeLabel: review.meta?.range || '',
        seed: review.meta.id,
        intention: review.meta?.intention || '',
        moodHint,
        complete: (prompt, stage) => callModel(ctx, { ...prompt, info, maxTokens: stage === 'letterExtras' ? 3200 : 4800 }),
        parse: extractJson,
      })
      if (!letter) return json(res, 502, { error: 'bad-output' })
      await updateReviewAiLetter(review.meta.id, letter)
      return json(res, 200, { ok: true, aiLetter: letter })
    } catch (err) {
      return json(res, 502, { error: 'bad-output', detail: formatFailureDetail(err, { stage: 'letter' }) })
    }
  }
  if (method === 'POST' && path === '/review/memory') {
    const body = await readBody(req)
    const review = await readReview(body?.id)
    if (!review || review.format === 'markdown') return json(res, 404, { error: 'not-found' })
    const cleanEdits = sanitizeMemoryEdits(body?.edits)
    const ok = await updateReviewMemoryEdits(review.meta.id, cleanEdits)
    return ok ? json(res, 200, { ok: true, memoryEdits: cleanEdits }) : json(res, 500, { error: 'save-failed' })
  }
  if (method === 'POST' && path === '/review/memory/generate') {
    const body = await readBody(req)
    const review = await readReview(body?.id)
    if (!review || review.format === 'markdown' || review.meta?.generation?.stages !== 2) return json(res, 404, { error: 'not-found' })
    const memoryInput = buildMemoryInputFromReview(review)
    if (!memoryInput.text) return json(res, 400, { error: 'no-records' })
    const info = modelInfo(ctx)
    if (!info) return json(res, 400, { error: 'no-model' })
    const lang = typeof body?.lang === 'string' ? body.lang : (review.meta?.lang || 'en')
    try {
      const { memory } = await generateMemorySpaceForReview({
        memoryInput,
        lang,
        rangeLabel: review.meta?.range || '',
        complete: prompt => callModel(ctx, { ...prompt, info, maxTokens: 4200 }),
        parse: extractJson,
      })
      if (!memory) return json(res, 502, { error: 'bad-output' })
      await updateReviewMemory(review.meta.id, memory)
      return json(res, 200, { ok: true, memory })
    } catch (err) {
      return json(res, 502, { error: 'bad-output', detail: formatFailureDetail(err, { stage: 'memory' }) })
    }
  }
  if (method === 'POST' && path === '/delete-review') {
    const body = await readBody(req)
    if (body.confirm !== 'delete') return json(res, 400, { error: 'confirm-required' })
    return (await deleteReview(body.id)) ? json(res, 200, { ok: true }) : json(res, 400, { error: 'bad-id' })
  }
  if (method === 'POST' && path === '/delete-all') {
    const body = await readBody(req)
    if (body.confirm !== 'delete') return json(res, 400, { error: 'confirm-required' })
    if (['reading', 'writing', 'saving'].includes(job.state)) return json(res, 409, { error: 'busy' })
    await deleteAll()
    Object.assign(job, { state: 'idle', error: '', detail: '', reviewId: '', stats: null, reading: null, stages: null })
    return json(res, 200, { ok: true })
  }
  if (method === 'POST' && path === '/share/save') {
    const body = await readBody(req)
    const { filename, data, isBase64 } = body
    if (typeof filename !== 'string' || typeof data !== 'string' ||
        !(isBase64 === true && /\.png$/i.test(filename) && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(data) ||
          isBase64 === false && /\.html$/i.test(filename) && isStaticHtml(data))) return json(res, 400, { error: 'bad-args' })
    try {
      const savedPath = await saveShareFile({ filename, data, isBase64: Boolean(isBase64) })
      return json(res, 200, { ok: true, filename, path: savedPath })
    } catch (err) {
      return json(res, 400, { error: err.message })
    }
  }
  if (method === 'POST' && path === '/share/reveal') {
    const body = await readBody(req)
    const filename = typeof body?.filename === 'string' ? body.filename : ''
    if (filename && !SAFE_FILENAME.test(filename)) return json(res, 400, { error: 'bad-filename' })
    await mkdir(SHARES, { recursive: true })
    revealInFinder(filename && existsSync(join(SHARES, filename)) ? join(SHARES, filename) : SHARES)
    return json(res, 200, { ok: true })
  }
  if (method === 'POST' && path === '/data/reveal') {
    await mkdir(ROOT, { recursive: true })
    return json(res, 200, { ok: revealInFinder(ROOT) })
  }
  if (method === 'POST' && path === '/export/review') {
    const body = await readBody(req)
    const review = await readReview(body.id)
    if (!review || review.format === 'markdown') return json(res, 404, { error: 'review-not-found' })
    const includeSelf = body?.includeSelf !== false
    const style = typeof body?.style === 'string' ? body.style : ''
    const rawPng = typeof body?.sculpturePng === 'string' ? body.sculpturePng : ''
    const sculpturePng = (rawPng.length <= 1600000 && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(rawPng)) ? rawPng : ''
    const html = exportReviewHtml(review, {
      hideProjects: Boolean(body?.hideProjects),
      showVerifiedSources: body?.showVerifiedSources === true,
      includeSelf,
      style,
      sculpturePng,
    })
    const filename = `Melete-Review-${review.meta?.id || body.id}.html`
    const savedPath = await saveShareFile({ filename, data: html, isBase64: false })
    return json(res, 200, { ok: true, filename, path: savedPath, includeSelf })
  }
  return json(res, 404, { error: 'not-found' })
}

export default {
  inject: ['webServer', 'connection'],
  apply(ctx) {
    ctx.effect(() => ctx.webServer.register({
      kind: 'prefix',
      path: '/melete',
      auth: 'required',
      handler: async (req, res, peer) => {
        try {
          const rejection = requestRejection(ctx, req, peer)
          if (rejection) return json(res, rejection, { error: 'unauthorized' })
          await route(ctx, req, res)
        } catch (err) {
          if (res.headersSent) return res.end()
          json(res, err.status || 500, { error: err.message })
        }
      },
    }), 'dsh-plugin-melete: /melete routes')
  },
}
