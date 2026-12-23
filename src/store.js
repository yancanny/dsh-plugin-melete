// Melete 的本地存储：~/.melete/ 下的设置与复盘。只读写这个文件夹，不碰其他任何地方。
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve, sep, win32 } from 'node:path'
import { execFile } from 'node:child_process'
import { clearSessionCache } from './dsh-digest-core.js'

export const ROOT = join(homedir(), '.melete')
export const SHARES = join(ROOT, 'shares')
const REVIEWS = join(ROOT, 'reviews')
const SETTINGS = join(ROOT, 'settings.json')

export const DEFAULT_SETTINGS = Object.freeze({
  format: 1,
  language: 'auto', // auto = 跟随 DSH
  style: 'auto', // auto = 按地区；greek | chinese | babylonian | indian | egyptian | roman | maya | inca
  occasionalSwitch: true,
  highlightsAndMaxims: true,
  enableFreeReview: true,
  enableAiLetter: true,
  enableMemorySpace: true,
  freeReviewMode: 'balanced',
  lastFreeForms: [],
  defaultDays: 30, // 0 = 全部
  // 分享初值：默认展示最完整的内容，用户可以在设置里改成自己的常用口径。
  shareIncludeSelf: true,
  shareHideProjects: false,
  shareShowMoments: true,
  shareShowVerifiedSources: true,
  savedMethods: [],
})

const LANGS = new Set(['auto', 'zh', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt'])
const STYLES = new Set(['auto', 'greek', 'chinese', 'babylonian', 'indian', 'egyptian', 'roman', 'maya', 'inca'])

export async function readSettings() {
  try {
    const raw = JSON.parse(await readFile(SETTINGS, 'utf8'))
    return { ...DEFAULT_SETTINGS, ...raw }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export async function saveSettings(patch) {
  const next = { ...(await readSettings()) }
  if (patch && typeof patch === 'object') {
    if (LANGS.has(patch.language)) next.language = patch.language
    if (patch.style !== undefined && !STYLES.has(patch.style)) throw new Error('bad-style')
    if (STYLES.has(patch.style)) next.style = patch.style
    if (typeof patch.highlightsAndMaxims === 'boolean') next.highlightsAndMaxims = patch.highlightsAndMaxims
    if (typeof patch.enableFreeReview === 'boolean') next.enableFreeReview = patch.enableFreeReview
    if (typeof patch.enableAiLetter === 'boolean') next.enableAiLetter = patch.enableAiLetter
    if (typeof patch.enableMemorySpace === 'boolean') next.enableMemorySpace = patch.enableMemorySpace
    if (patch.freeReviewMode === 'balanced' || patch.freeReviewMode === 'flagship') next.freeReviewMode = patch.freeReviewMode
    if (Array.isArray(patch.lastFreeForms)) {
      next.lastFreeForms = [...new Set(patch.lastFreeForms.filter(id => typeof id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(id)))].slice(0, 4)
    }
    if (typeof patch.occasionalSwitch === 'boolean') next.occasionalSwitch = patch.occasionalSwitch
    if (typeof patch.checkUpdatesOnOpen === 'boolean') next.checkUpdatesOnOpen = patch.checkUpdatesOnOpen
    if ([7, 30, 90, 365, 0].includes(Number(patch.defaultDays))) next.defaultDays = Number(patch.defaultDays)
    if (typeof patch.shareIncludeSelf === 'boolean') next.shareIncludeSelf = patch.shareIncludeSelf
    if (typeof patch.shareHideProjects === 'boolean') next.shareHideProjects = patch.shareHideProjects
    if (typeof patch.shareShowMoments === 'boolean') next.shareShowMoments = patch.shareShowMoments
    if (typeof patch.shareShowVerifiedSources === 'boolean') next.shareShowVerifiedSources = patch.shareShowVerifiedSources
    if (Array.isArray(patch.savedMethods)) {
      next.savedMethods = [...new Set(patch.savedMethods.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,80}$/i.test(id)))].slice(0, 300)
    }
  }
  await mkdir(ROOT, { recursive: true })
  await writeFile(SETTINGS, JSON.stringify(next, null, 2))
  return next
}

/** 复盘的编号就是生成时间，只允许数字、字母和连字符，防止拼出别的路径。 */
const SAFE_ID = /^[0-9A-Za-z-]{6,40}$/

export async function listReviews() {
  if (!existsSync(REVIEWS)) return []
  const files = await readdir(REVIEWS)
  const ids = new Set(files.filter(f => /\.(json|md)$/.test(f)).map(f => f.replace(/\.(json|md)$/, '')))
  const out = []
  for (const id of ids) {
    const r = await readReview(id)
    if (r) out.push({ id, createdAt: r.meta?.createdAt, range: r.meta?.range, rangeKind: r.meta?.rangeKind, title: r.title ?? '' })
  }
  return out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export async function readReview(id) {
  if (!SAFE_ID.test(String(id))) return null
  try {
    const path = join(REVIEWS, `${id}.json`)
    const parsed = JSON.parse(await readFile(path, 'utf8'))
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const createdAt = parsed.meta?.createdAt || (await stat(path)).mtime.toISOString()
      return { ...parsed, meta: { ...parsed.meta, id, createdAt } }
    }
  } catch {}
  try {
    const path = join(REVIEWS, `${id}.md`)
    const [text, info] = await Promise.all([readFile(path, 'utf8'), stat(path)])
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)
    const attrs = Object.fromEntries([...(frontmatter?.[1] || '').matchAll(/^([A-Za-z]+):[^\S\r\n]*(.+)$/gm)]
      .map(([, key, value]) => [key.toLowerCase(), value.trim().replace(/^['"]|['"]$/g, '')]))
    const markdown = text.slice(frontmatter?.[0].length || 0).trim()
    const title = attrs.title || /^# (.+)$/m.exec(markdown)?.[1] || id
    const createdAt = attrs.createdat || attrs.date || info.mtime.toISOString()
    return { format: 'markdown', meta: { id, range: attrs.range || '', createdAt }, title, markdown }
  } catch {
    return null
  }
}

export async function saveReview(review, markdown) {
  await mkdir(REVIEWS, { recursive: true })
  const id = review.meta.id
  if (!SAFE_ID.test(id)) throw new Error('bad review id')
  await writeFile(join(REVIEWS, `${id}.json`), JSON.stringify(review, null, 2))
  await writeFile(join(REVIEWS, `${id}.md`), markdown)
}

/** 删除某一期复盘：只删 reviews 文件夹里编号对应的两个文件。 */
export async function updateReviewStatue(id, statueId) {
  if (!SAFE_ID.test(String(id)) || !/^[a-z0-9-]{1,40}$/.test(String(statueId))) return false
  const path = join(REVIEWS, `${id}.json`)
  let review
  try { review = JSON.parse(await readFile(path, 'utf8')) } catch { return false }
  if (!review || typeof review !== 'object' || Array.isArray(review)) return false
  review.statueId = statueId
  await writeFile(path, JSON.stringify(review, null, 2))
  return true
}

export async function updateReviewAiLetter(id, aiLetter) {
  if (!SAFE_ID.test(String(id)) || !aiLetter || typeof aiLetter !== 'object' || Array.isArray(aiLetter)) return false
  const path = join(REVIEWS, `${id}.json`)
  let review
  try { review = JSON.parse(await readFile(path, 'utf8')) } catch { return false }
  if (!review || typeof review !== 'object' || Array.isArray(review)) return false
  review.aiLetter = aiLetter
  await writeFile(path, JSON.stringify(review, null, 2))
  return true
}

export async function updateReviewMemory(id, memory) {
  if (!SAFE_ID.test(String(id)) || !memory || typeof memory !== 'object' || Array.isArray(memory)) return false
  const path = join(REVIEWS, `${id}.json`)
  let review
  try { review = JSON.parse(await readFile(path, 'utf8')) } catch { return false }
  if (!review || typeof review !== 'object' || Array.isArray(review)) return false
  review.memory = memory
  await writeFile(path, JSON.stringify(review, null, 2))
  return true
}

export async function updateReviewMemoryEdits(id, memoryEdits) {
  if (!SAFE_ID.test(String(id)) || !memoryEdits || typeof memoryEdits !== 'object' || Array.isArray(memoryEdits)) return false
  const path = join(REVIEWS, `${id}.json`)
  let review
  try { review = JSON.parse(await readFile(path, 'utf8')) } catch { return false }
  if (!review || typeof review !== 'object' || Array.isArray(review)) return false
  review.memoryEdits = memoryEdits
  await writeFile(path, JSON.stringify(review, null, 2))
  return true
}

export async function deleteReview(id) {
  if (!SAFE_ID.test(String(id))) return false
  await rm(join(REVIEWS, `${id}.json`), { force: true })
  await rm(join(REVIEWS, `${id}.md`), { force: true })
  return true
}

/** 失败时的诊断：只有长度、结束原因这类数字，不含任何对话内容。 */
export async function writeDiagnostics(info) {
  await mkdir(ROOT, { recursive: true })
  await writeFile(join(ROOT, 'last-error.json'), JSON.stringify(info, null, 2))
}

/** 一键删除：只清理 DSH 管理的本机数据。 */
export async function deleteAll() {
  const target = resolve(ROOT)
  if (!target.endsWith(`${sep}.melete`) || resolve(homedir()) === target) throw new Error('refusing to delete unexpected path')
  clearSessionCache()
  for (const entry of ['reviews', 'shares', 'cache', 'settings.json', 'last-error.json']) {
    await rm(join(target, entry), { recursive: true, force: true })
  }
}

export const SAFE_FILENAME = /^(?!.*\.\.)[\p{L}\p{N}_.-]{1,140}$/u

export async function saveShareFile({ filename, data, isBase64 = false }) {
  if (!SAFE_FILENAME.test(filename)) throw new Error('bad filename')
  await mkdir(SHARES, { recursive: true })
  const fullPath = join(SHARES, filename)
  if (isBase64) {
    const clean = data.replace(/^data:[^;]+;base64,/, '')
    await writeFile(fullPath, Buffer.from(clean, 'base64'))
  } else {
    await writeFile(fullPath, data, 'utf8')
  }
  return fullPath
}

export function revealCommand(filePath, platform = process.platform, fileExists = existsSync(filePath)) {
  if (typeof filePath !== 'string' || !filePath) return null
  const isDir = fileExists && (() => { try { return statSync(filePath).isDirectory() } catch { return false } })()
  const dir = isDir ? filePath : dirname(filePath)
  if (platform === 'darwin') {
    if (fileExists && !isDir) return { cmd: 'open', args: ['-R', filePath] }
    if (isDir || existsSync(dir)) return { cmd: 'open', args: [dir] }
    return null
  }
  if (platform === 'win32') {
    if (fileExists && !isDir) return { cmd: 'explorer.exe', args: [`/select,${win32.normalize(filePath)}`] }
    if (isDir || existsSync(dir)) return { cmd: 'explorer.exe', args: [win32.normalize(dir)] }
    return null
  }
  if (isDir || existsSync(dir)) return { cmd: 'xdg-open', args: [dir] }
  return null
}

export function revealInFinder(filePath) {
  const spec = revealCommand(filePath)
  if (!spec) return false
  execFile(spec.cmd, spec.args, () => {})
  return true
}
