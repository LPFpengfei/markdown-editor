import {
  getAllDocs,
  getContent,
  getDocTombstones,
  getFolderTombstones,
  getFolders,
  removeContent,
  setAllDocs,
  setContent,
  setDocTombstones,
  setFolderTombstones,
  setFolders
} from './documentStore.js'
import { makeId, titleFromMarkdown } from './markdown.js'
import { formatSyncTime, summarizeSync } from './webdav.js'

/**
 * GitHub 仓库双向同步服务（纯前端直连 GitHub REST API，零中转服务器）。
 *
 * 目录映射策略（与素笺侧栏 1:1 对齐）：
 * - 文件夹对应 GitHub 真实子目录（如 sujian/写字板/），空文件夹以 .gitkeep 占位；
 * - 文档按标题名落盘为可读的 .md 文件（如 sujian/写字板/写字板.md、sujian/欢迎来到素笺.md）；
 * - meta.json (v2) 记录文档/文件夹元数据、墓碑与 remotePath/remoteSha，既兼容既有同步协议，
 *   又支持自动迁移旧版 docs/<id>.md 文件，并双向同步用户在 GitHub 网页手动创建的目录与 .md 文件；
 * - 所有请求仅在浏览器与 api.github.com 之间直连，测试连接与同步前主动校验 private 标志。
 */

export const GITHUB_SYNC_STORAGE_KEY = 'sujian:github'
export const GITHUB_SYNC_LAST_KEY = 'sujian:github:last'
export const GITHUB_SYNC_TIMEOUT = 15000
export const GITHUB_API_BASE = 'https://api.github.com'

export const DEFAULT_GITHUB_SETTINGS = {
  repo: '',
  branch: 'main',
  dir: 'sujian',
  token: '',
  autoSync: false,
  allowPublicRepo: false
}

export { formatSyncTime, summarizeSync }

export function loadGitHubSettings() {
  try {
    const raw = localStorage.getItem(GITHUB_SYNC_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_GITHUB_SETTINGS }
    return { ...DEFAULT_GITHUB_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_GITHUB_SETTINGS }
  }
}

export function saveGitHubSettings(settings) {
  localStorage.setItem(GITHUB_SYNC_STORAGE_KEY, JSON.stringify(settings))
}

export function loadGitHubLastSync() {
  try {
    const raw = localStorage.getItem(GITHUB_SYNC_LAST_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveGitHubLastSync(record) {
  localStorage.setItem(GITHUB_SYNC_LAST_KEY, JSON.stringify(record))
}

/**
 * 解析用户输入的仓库标识：支持 `owner/repo` 或 `https://github.com/owner/repo(.git)`。
 */
export function parseGitHubRepo(input) {
  const raw = String(input || '').trim()
  if (!raw) return null

  const cleaned = raw
    .replace(/^https?:\/\/(?:www\.)?github\.com\//i, '')
    .replace(/^git@github\.com:/i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '')

  const parts = cleaned.split('/').filter(Boolean)
  if (parts.length < 2) return null

  const [owner, repo] = parts
  if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) {
    return null
  }
  return { owner, repo, fullName: `${owner}/${repo}` }
}

function normalizeDir(dir) {
  return String(dir || '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
}

function normalizeRemotePath(filePath) {
  return String(filePath || '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
}

function resolveRemotePaths(settings) {
  const dir = normalizeDir(settings.dir)
  const prefix = dir ? `${dir}/` : ''
  return {
    dir,
    prefix,
    metaPath: `${prefix}meta.json`,
    legacyDocPath: (id) => `${prefix}docs/${id}.md`
  }
}

function sanitizeSegment(name, fallback) {
  const cleaned = String(name || '')
    .replace(/[\/\\:*?"<>|\x00-\x1f]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+|\.+$/g, '')
    .trim()
    .slice(0, 80)

  if (!cleaned || cleaned === '.' || cleaned === '..') return fallback
  return cleaned
}

function resolvePrevDocPath(paths, doc) {
  if (doc?.remotePath) return normalizeRemotePath(doc.remotePath)
  return paths.legacyDocPath(doc.id)
}

function titleForRemoteFile(filePath, markdown) {
  const base = String(filePath || '').split('/').pop() || ''
  const stem = base.replace(/\.(md|markdown)$/i, '').trim()
  if (stem) return stem
  return titleFromMarkdown(markdown)
}

function encodePathSegments(path) {
  return path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

/** 分块 UTF-8 -> Base64，避免长文档触发 String.fromCharCode 参数栈溢出。 */
export function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''))
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...chunk)
  }
  return btoa(binary)
}

export function base64ToUtf8(base64) {
  const cleaned = String(base64 || '').replace(/\s+/g, '')
  const binary = atob(cleaned)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder('utf-8').decode(bytes)
}

async function githubRequest(settings, method, endpoint, body) {
  const token = String(settings.token || '').trim()
  if (!token) {
    throw new Error('请先填写 GitHub Personal Access Token')
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), GITHUB_SYNC_TIMEOUT)

  try {
    return await fetch(`${GITHUB_API_BASE}${endpoint}`, {
      method,
      credentials: 'omit',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        ...(body !== undefined ? { 'Content-Type': 'application/json; charset=utf-8' } : {})
      },
      body: body !== undefined ? JSON.stringify(body) : undefined
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('连接 GitHub 超时（15 秒），请检查网络后重试')
    }
    throw new Error('无法连接 GitHub API，请检查本地网络环境')
  } finally {
    clearTimeout(timer)
  }
}

async function describeGitHubError(response) {
  let detail = ''
  try {
    const payload = await response.json()
    if (payload?.message) detail = String(payload.message)
  } catch {
    // 忽略非 JSON 错误体
  }

  if (response.status === 401) {
    return 'Token 无效或已过期，请检查 Personal Access Token'
  }
  if (response.status === 403) {
    return detail.toLowerCase().includes('rate limit')
      ? 'GitHub API 请求频率超限，请稍后再试'
      : '权限不足（403）：请确认 Token 已授予该仓库的 Contents 读写权限'
  }
  if (response.status === 404) {
    return '未找到仓库或无访问权限（404）：请检查仓库名是否正确，且 Token 已授权访问该私有仓库'
  }
  if (response.status === 409) {
    return '远端分支出现并发更新冲突（409），请稍后重新点击同步'
  }
  if (response.status === 422) {
    return `参数或分支无效（422）：请确认分支名称与仓库一致${detail ? `（${detail}）` : ''}`
  }
  return `GitHub 返回 ${response.status}${detail ? `：${detail}` : ''}`
}

async function diagnoseNotFound(settings, parsed) {
  try {
    const userResp = await githubRequest(settings, 'GET', '/user')
    if (!userResp.ok) return ''
    const user = await userResp.json()
    const login = user?.login || ''
    if (!login) return ''

    const reposResp = await githubRequest(settings, 'GET', '/user/repos?per_page=100&visibility=all')
    if (reposResp.ok) {
      const repos = await reposResp.json()
      if (Array.isArray(repos) && repos.every((r) => !r.private)) {
        return `未找到仓库或无权限（404）：Token 属于「${login}」，但当前未包含任何私有仓库权限。请到 GitHub Token 设置将 Repository access 改为「Only select repositories」并勾选「${parsed.repo}」，同时授予 Contents: Read and write。`
      }
    }

    if (login.toLowerCase() !== parsed.owner.toLowerCase()) {
      return `未找到仓库或无权限（404）：Token 所属账号为「${login}」，请确认该账号有权访问「${parsed.fullName}」，且已勾选该私有仓库并授予 Contents 读写权限。`
    }
    return `未找到仓库或无权限（404）：已识别账号「${login}」，请确认仓库名「${parsed.fullName}」拼写正确，且该 Token 已勾选此私有仓库并开启 Contents: Read and write。`
  } catch {
    return ''
  }
}

/**
 * 校验仓库连通性并读取可见性（private / public）与默认分支。
 */
export async function testGitHubConnection(settings) {
  const parsed = parseGitHubRepo(settings.repo)
  if (!parsed) {
    throw new Error('仓库格式无效，请输入「用户名/仓库名」或完整 GitHub 仓库链接')
  }

  const response = await githubRequest(
    settings,
    'GET',
    `/repos/${parsed.owner}/${parsed.repo}`
  )
  if (!response.ok) {
    if (response.status === 404) {
      const hint = await diagnoseNotFound(settings, parsed)
      if (hint) throw new Error(hint)
    }
    throw new Error(await describeGitHubError(response))
  }

  const repoInfo = await response.json()
  return {
    fullName: repoInfo.full_name || parsed.fullName,
    isPrivate: Boolean(repoInfo.private),
    defaultBranch: repoInfo.default_branch || 'main',
    canPush: repoInfo.permissions ? Boolean(repoInfo.permissions.push) : true
  }
}

async function getRemoteFile(settings, parsed, filePath) {
  const branch = String(settings.branch || 'main').trim() || 'main'
  const encoded = encodePathSegments(filePath)
  const response = await githubRequest(
    settings,
    'GET',
    `/repos/${parsed.owner}/${parsed.repo}/contents/${encoded}?ref=${encodeURIComponent(branch)}`
  )

  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`读取远端文件失败：${await describeGitHubError(response)}`)
  }

  const data = await response.json()
  if (Array.isArray(data)) {
    throw new Error(`远端路径「${filePath}」是目录而非文件`)
  }

  if (data.content && data.encoding === 'base64') {
    return { sha: data.sha, text: base64ToUtf8(data.content) }
  }

  // 超过 1MB 的文件 GitHub Contents API 不内联 content，改走 Git Blob 接口读取。
  if (data.sha) {
    const blobResp = await githubRequest(
      settings,
      'GET',
      `/repos/${parsed.owner}/${parsed.repo}/git/blobs/${encodeURIComponent(data.sha)}`
    )
    if (!blobResp.ok) {
      throw new Error(`读取大文件失败：${await describeGitHubError(blobResp)}`)
    }
    const blobData = await blobResp.json()
    return {
      sha: data.sha,
      text: blobData.encoding === 'base64' ? base64ToUtf8(blobData.content) : String(blobData.content ?? '')
    }
  }

  return { sha: data.sha, text: '' }
}

async function putRemoteFile(settings, parsed, filePath, text, commitMessage, knownSha) {
  const branch = String(settings.branch || 'main').trim() || 'main'
  let sha = knownSha
  if (sha === undefined) {
    const existing = await getRemoteFile(settings, parsed, filePath)
    sha = existing?.sha
  }

  const encoded = encodePathSegments(filePath)
  const response = await githubRequest(
    settings,
    'PUT',
    `/repos/${parsed.owner}/${parsed.repo}/contents/${encoded}`,
    {
      message: commitMessage,
      content: utf8ToBase64(text),
      branch,
      ...(sha ? { sha } : {})
    }
  )

  if (!response.ok) {
    throw new Error(`写入「${filePath}」失败：${await describeGitHubError(response)}`)
  }
  const data = await response.json()
  return data?.content?.sha
}

async function deleteRemoteFile(settings, parsed, filePath, commitMessage, knownSha) {
  const branch = String(settings.branch || 'main').trim() || 'main'
  let sha = knownSha
  if (!sha) {
    const existing = await getRemoteFile(settings, parsed, filePath)
    sha = existing?.sha
  }
  if (!sha) return

  const encoded = encodePathSegments(filePath)
  const response = await githubRequest(
    settings,
    'DELETE',
    `/repos/${parsed.owner}/${parsed.repo}/contents/${encoded}`,
    {
      message: commitMessage,
      sha,
      branch
    }
  )

  if (!response.ok && response.status !== 404) {
    throw new Error(`删除「${filePath}」失败：${await describeGitHubError(response)}`)
  }
}

/**
 * 单次 Git Tree 请求扫描同步目录下所有文件（含可见 .md、旧版 docs/<id>.md 与空文件夹 .gitkeep）。
 */
async function listRemoteTree(settings, parsed, paths) {
  const branch = String(settings.branch || 'main').trim() || 'main'
  const response = await githubRequest(
    settings,
    'GET',
    `/repos/${parsed.owner}/${parsed.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`
  )

  if (response.status === 404 || response.status === 409) {
    return { mdFiles: [], gitkeepDirs: [], allBlobsByPath: new Map(), truncated: false }
  }
  if (!response.ok) {
    throw new Error(`扫描仓库文件失败：${await describeGitHubError(response)}`)
  }

  const data = await response.json()
  const tree = Array.isArray(data?.tree) ? data.tree : []
  const mdFiles = []
  const gitkeepDirs = []
  const allBlobsByPath = new Map()

  for (const entry of tree) {
    if (entry?.type !== 'blob' || typeof entry.path !== 'string') continue
    const normalized = normalizeRemotePath(entry.path)
    if (paths.prefix && !normalized.startsWith(paths.prefix)) continue
    allBlobsByPath.set(normalized, entry.sha || '')

    const rel = paths.prefix ? normalized.slice(paths.prefix.length) : normalized
    if (!rel) continue
    const segments = rel.split('/').filter(Boolean)

    // 识别一级子目录下的 .gitkeep（用于还原 GitHub 中新建的空文件夹）
    if (segments.length === 2 && segments[1] === '.gitkeep' && !segments[0].startsWith('.')) {
      gitkeepDirs.push({
        folderName: segments[0],
        dirPath: `${paths.prefix}${segments[0]}`,
        keepPath: normalized
      })
      continue
    }

    if (segments.some((seg) => seg.startsWith('.'))) continue
    if (/\.(md|markdown)$/i.test(normalized)) {
      mdFiles.push({ path: normalized, sha: entry.sha || '' })
    }
  }

  return { mdFiles, gitkeepDirs, allBlobsByPath, truncated: Boolean(data?.truncated) }
}

/**
 * 为合并后的文件夹分配 1:1 对应的 GitHub 真实子目录路径（如 sujian/写字板），并处理重名。
 */
function assignFolderDirs(paths, folders) {
  const sorted = [...folders].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
  const used = new Set()
  const result = new Map()

  for (const folder of sorted) {
    const baseName = sanitizeSegment(folder.name, '未命名文件夹')
    let candidate = `${paths.prefix}${baseName}`
    let index = 2
    while (used.has(candidate.toLowerCase())) {
      candidate = `${paths.prefix}${baseName} (${index})`
      index += 1
    }
    used.add(candidate.toLowerCase())
    result.set(folder.id, candidate)
  }

  return result
}

/**
 * 为文档分配 1:1 对应的 GitHub 真实文件路径（如 sujian/写字板/写字板.md、sujian/欢迎来到素笺.md）。
 * 同目录重名时按创建时间稳定编号，避免反复抖动改名。
 */
function assignDocPaths(paths, docs, folderDirMap) {
  const sorted = [...docs].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
  const used = new Set([paths.metaPath.toLowerCase()])
  const result = new Map()

  for (const doc of sorted) {
    const dirPrefix = doc.folderId && folderDirMap.has(doc.folderId)
      ? `${folderDirMap.get(doc.folderId)}/`
      : paths.prefix
    const baseTitle = sanitizeSegment(doc.title, '未命名文档')
    let candidate = `${dirPrefix}${baseTitle}.md`
    let index = 2
    while (used.has(candidate.toLowerCase())) {
      candidate = `${dirPrefix}${baseTitle} (${index}).md`
      index += 1
    }
    used.add(candidate.toLowerCase())
    result.set(doc.id, candidate)
  }

  return result
}

/**
 * 执行一次完整的 GitHub 仓库双向同步。
 *
 * 同步顺序：
 * 1. 校验仓库可见性与权限（公开仓库默认拦截）；
 * 2. 合并文件夹（并同步 GitHub 中新建的空文件夹）；
 * 3. 为每个文档计算 1:1 目标路径（<dir>/<文件夹>/<标题>.md），执行内容合并、路径迁移与删除；
 * 4. 扫描并导入仓库中未被托管的手建 .md 文件（子目录自动归入对应文件夹）；
 * 5. 维护空文件夹的 .gitkeep，并清理已删除/非空文件夹多余的 .gitkeep；
 * 6. 写回本地存储与远端 meta.json。
 */
export async function syncGitHubNow(settings = loadGitHubSettings()) {
  const parsed = parseGitHubRepo(settings.repo)
  if (!parsed) {
    throw new Error('请先填写有效的 GitHub 仓库地址（格式：用户名/仓库名）')
  }

  const repoInfo = await testGitHubConnection(settings)
  if (!repoInfo.canPush) {
    throw new Error('当前 Token 对该仓库没有写入权限，请授予 Contents: Read and write 权限')
  }

  if (!repoInfo.isPrivate && !settings.allowPublicRepo) {
    const error = new Error(
      '检测到该仓库为「公开仓库（Public）」！为防止隐私泄露已拦截本次同步。请将仓库改为私有（Private），或在设置中勾选确认公开仓库风险后再试。'
    )
    error.isPrivate = false
    throw error
  }

  const effectiveSettings = {
    ...settings,
    branch: String(settings.branch || '').trim() || repoInfo.defaultBranch || 'main'
  }

  const paths = resolveRemotePaths(effectiveSettings)
  const result = {
    pulled: 0,
    pushed: 0,
    deletedLocal: 0,
    deletedRemote: 0,
    errors: [],
    isPrivate: repoInfo.isPrivate
  }

  const [metaFile, treeInfo] = await Promise.all([
    getRemoteFile(effectiveSettings, parsed, paths.metaPath),
    listRemoteTree(effectiveSettings, parsed, paths)
  ])

  const { mdFiles: remoteMdFiles, gitkeepDirs, allBlobsByPath, truncated: treeTruncated } = treeInfo
  const hadRemoteMeta = Boolean(metaFile)
  let remote = {
    version: 2,
    docs: [],
    tombstones: [],
    folders: [],
    folderTombstones: []
  }

  if (metaFile) {
    try {
      const data = JSON.parse(metaFile.text)
      remote = {
        version: data.version ?? 1,
        docs: Array.isArray(data.docs) ? data.docs : [],
        tombstones: Array.isArray(data.tombstones) ? data.tombstones : [],
        folders: Array.isArray(data.folders) ? data.folders : [],
        folderTombstones: Array.isArray(data.folderTombstones) ? data.folderTombstones : []
      }
    } catch {
      throw new Error('远端索引文件损坏（meta.json 不是合法 JSON）')
    }
  }

  // ==================== 1. 先合并文件夹 ====================
  const folderTombstones = new Map()
  for (const item of [...getFolderTombstones(), ...remote.folderTombstones]) {
    folderTombstones.set(item.id, Math.max(folderTombstones.get(item.id) ?? 0, item.deletedAt))
  }
  const localFolders = new Map(getFolders().map((folder) => [folder.id, folder]))
  const remoteFolders = new Map(remote.folders.map((folder) => [folder.id, folder]))
  const mergedFolders = new Map()
  const obsoleteKeepDirs = new Set()

  for (const id of new Set([...localFolders.keys(), ...remoteFolders.keys()])) {
    const local = localFolders.get(id)
    const remoteFolder = remoteFolders.get(id)
    const deletedAt = folderTombstones.get(id)
    const latest = remoteFolder
      ? local && local.updatedAt >= remoteFolder.updatedAt
        ? local
        : remoteFolder
      : local
    if (deletedAt !== undefined && (!latest || deletedAt >= latest.updatedAt)) {
      const deadDir = remoteFolder?.remoteDir || local?.remoteDir
      if (deadDir) obsoleteKeepDirs.add(normalizeRemotePath(deadDir))
      continue
    }
    folderTombstones.delete(id)
    if (latest) mergedFolders.set(id, latest)
  }

  const folderDirMap = assignFolderDirs(paths, [...mergedFolders.values()])
  for (const [id, folder] of mergedFolders) {
    const targetDir = folderDirMap.get(id)
    const prevDir = folder.remoteDir ? normalizeRemotePath(folder.remoteDir) : ''
    if (prevDir && prevDir !== targetDir) {
      obsoleteKeepDirs.add(prevDir)
    }
    mergedFolders.set(id, { ...folder, remoteDir: targetDir })
  }

  // ==================== 2. 合并文档并确定每篇文档的目标路径 ====================
  const localDocs = getAllDocs()
  const localTombstones = getDocTombstones()
  const localMap = new Map(localDocs.map((doc) => [doc.id, doc]))
  const remoteMap = new Map(remote.docs.map((doc) => [doc.id, doc]))
  const tombstones = new Map()
  for (const item of [...localTombstones, ...remote.tombstones]) {
    tombstones.set(item.id, Math.max(tombstones.get(item.id) ?? 0, item.deletedAt))
  }

  const activeCandidates = []
  const deletedPaths = new Set()
  const ids = new Set([...localMap.keys(), ...remoteMap.keys()])

  for (const id of ids) {
    const local = localMap.get(id)
    const remoteDoc = remoteMap.get(id)
    const deletedAt = tombstones.get(id)
    const latest = remoteDoc
      ? local && local.updatedAt >= remoteDoc.updatedAt
        ? local
        : remoteDoc
      : local

    if (deletedAt !== undefined && (!latest || deletedAt >= latest.updatedAt)) {
      const pathsToRemove = new Set()
      if (remoteDoc) pathsToRemove.add(resolvePrevDocPath(paths, remoteDoc))
      if (local) pathsToRemove.add(resolvePrevDocPath(paths, local))
      pathsToRemove.add(paths.legacyDocPath(id))

      if (local) {
        removeContent(id)
        result.deletedLocal += 1
      }
      for (const deadPath of pathsToRemove) {
        deletedPaths.add(deadPath)
        const deadSha = allBlobsByPath.get(deadPath)
        if (deadSha) {
          await deleteRemoteFile(
            effectiveSettings,
            parsed,
            deadPath,
            `docs(sujian): delete ${latest?.title || id}`,
            deadSha
          )
          allBlobsByPath.delete(deadPath)
          result.deletedRemote += 1
        }
      }
      continue
    }

    tombstones.delete(id)
    if (!latest) continue

    const normalizedLatest =
      latest.folderId && !mergedFolders.has(latest.folderId)
        ? { ...latest, folderId: null }
        : latest

    activeCandidates.push({ id, local, remoteDoc, latest: normalizedLatest })
  }

  const docTargetPathMap = assignDocPaths(
    paths,
    activeCandidates.map((item) => item.latest),
    folderDirMap
  )

  const merged = new Map()

  for (const { id, local, remoteDoc, latest } of activeCandidates) {
    const targetPath = docTargetPathMap.get(id)
    const prevRemotePath = remoteDoc ? resolvePrevDocPath(paths, remoteDoc) : null
    const prevLocalPath = local ? resolvePrevDocPath(paths, local) : null
    const sourcePath = prevRemotePath || prevLocalPath || targetPath
    const sourceSha = allBlobsByPath.get(sourcePath)
    const targetSha = !treeTruncated ? (allBlobsByPath.get(targetPath) || null) : allBlobsByPath.get(targetPath)
    let migrated = false

    try {
      if (local && remoteDoc) {
        if (local.updatedAt > remoteDoc.updatedAt) {
          const newSha = await putRemoteFile(
            effectiveSettings,
            parsed,
            targetPath,
            getContent(id),
            `docs(sujian): update ${latest.title || id}`,
            targetSha
          )
          allBlobsByPath.set(targetPath, newSha || '')
          if (prevRemotePath && prevRemotePath !== targetPath && allBlobsByPath.has(prevRemotePath)) {
            await deleteRemoteFile(
              effectiveSettings,
              parsed,
              prevRemotePath,
              `docs(sujian): move ${latest.title || id}`,
              allBlobsByPath.get(prevRemotePath)
            )
            allBlobsByPath.delete(prevRemotePath)
            deletedPaths.add(prevRemotePath)
          }
          merged.set(id, { ...latest, remotePath: targetPath, remoteSha: newSha || latest.remoteSha })
          result.pushed += 1
        } else if (remoteDoc.updatedAt > local.updatedAt) {
          const downloaded = await getRemoteFile(effectiveSettings, parsed, sourcePath)
          if (downloaded !== null) {
            setContent(id, downloaded.text)
            let finalSha = downloaded.sha || sourceSha
            if (sourcePath !== targetPath) {
              finalSha = await putRemoteFile(
                effectiveSettings,
                parsed,
                targetPath,
                downloaded.text,
                `docs(sujian): move ${latest.title || id}`,
                targetSha
              )
              allBlobsByPath.set(targetPath, finalSha || '')
              if (allBlobsByPath.has(sourcePath)) {
                await deleteRemoteFile(
                  effectiveSettings,
                  parsed,
                  sourcePath,
                  `docs(sujian): clean old path ${latest.title || id}`,
                  allBlobsByPath.get(sourcePath)
                )
                allBlobsByPath.delete(sourcePath)
                deletedPaths.add(sourcePath)
              }
              migrated = true
            }
            merged.set(id, { ...latest, remotePath: targetPath, remoteSha: finalSha })
            result.pulled += 1
          } else {
            merged.set(id, latest)
            result.errors.push(`远端缺少「${remoteDoc.title}」的内容文件，已跳过`)
          }
        } else if (
          hadRemoteMeta &&
          !treeTruncated &&
          remoteDoc.remoteSha &&
          sourcePath === targetPath &&
          !allBlobsByPath.has(sourcePath)
        ) {
          // 此前已同步到该路径的文档在 GitHub 网页被直接删除或移走，且本地无新修改
          removeContent(id)
          result.deletedLocal += 1
          continue
        } else if (
          sourceSha &&
          latest.remoteSha &&
          sourceSha !== latest.remoteSha &&
          sourcePath === targetPath
        ) {
          // 用户直接在 GitHub 网页修改了该 .md 文件，按新 SHA 拉回最新内容
          const downloaded = await getRemoteFile(effectiveSettings, parsed, sourcePath)
          if (downloaded !== null) {
            setContent(id, downloaded.text)
            merged.set(id, {
              ...latest,
              updatedAt: Date.now(),
              title: latest.titleLocked ? latest.title : titleForRemoteFile(sourcePath, downloaded.text),
              remotePath: targetPath,
              remoteSha: downloaded.sha || sourceSha
            })
            result.pulled += 1
          } else {
            merged.set(id, latest)
          }
        } else if (sourcePath !== targetPath || !allBlobsByPath.has(targetPath)) {
          // 文件夹变更、重命名或旧版 docs/<id>.md 自动迁移到 1:1 可读目录与文件名
          const newSha = await putRemoteFile(
            effectiveSettings,
            parsed,
            targetPath,
            getContent(id),
            `docs(sujian): sync ${latest.title || id}`,
            targetSha
          )
          allBlobsByPath.set(targetPath, newSha || '')
          if (prevRemotePath && prevRemotePath !== targetPath && allBlobsByPath.has(prevRemotePath)) {
            await deleteRemoteFile(
              effectiveSettings,
              parsed,
              prevRemotePath,
              `docs(sujian): move ${latest.title || id}`,
              allBlobsByPath.get(prevRemotePath)
            )
            allBlobsByPath.delete(prevRemotePath)
            deletedPaths.add(prevRemotePath)
          }
          merged.set(id, { ...latest, remotePath: targetPath, remoteSha: newSha || latest.remoteSha })
          result.pushed += 1
          migrated = true
        } else {
          merged.set(id, { ...latest, remotePath: targetPath, remoteSha: targetSha || latest.remoteSha })
        }
      } else if (local) {
        const newSha = await putRemoteFile(
          effectiveSettings,
          parsed,
          targetPath,
          getContent(id),
          `docs(sujian): upload ${latest.title || id}`,
          targetSha
        )
        allBlobsByPath.set(targetPath, newSha || '')
        merged.set(id, { ...latest, remotePath: targetPath, remoteSha: newSha || latest.remoteSha })
        result.pushed += 1
      } else if (remoteDoc) {
        const downloaded = await getRemoteFile(effectiveSettings, parsed, sourcePath)
        if (downloaded !== null) {
          setContent(id, downloaded.text)
          let finalSha = downloaded.sha || sourceSha
          if (sourcePath !== targetPath) {
            finalSha = await putRemoteFile(
              effectiveSettings,
              parsed,
              targetPath,
              downloaded.text,
              `docs(sujian): move ${latest.title || id}`,
              targetSha
            )
            allBlobsByPath.set(targetPath, finalSha || '')
            if (allBlobsByPath.has(sourcePath)) {
              await deleteRemoteFile(
                effectiveSettings,
                parsed,
                sourcePath,
                `docs(sujian): clean old path ${latest.title || id}`,
                allBlobsByPath.get(sourcePath)
              )
              allBlobsByPath.delete(sourcePath)
              deletedPaths.add(sourcePath)
            }
          }
          merged.set(id, { ...latest, remotePath: targetPath, remoteSha: finalSha })
          result.pulled += 1
        } else {
          merged.set(id, latest)
          result.errors.push(`远端缺少「${remoteDoc.title}」的内容文件，已跳过`)
        }
      }
      void migrated
    } catch (error) {
      merged.set(id, latest)
      result.errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  const nextTombstones = [...tombstones].map(([id, deletedAt]) => ({ id, deletedAt }))

  // ==================== 3. 发现 GitHub 网页手动创建的 .md 与空文件夹 ====================
  const trackedPaths = new Set(deletedPaths)
  for (const doc of merged.values()) {
    if (doc.remotePath) trackedPaths.add(normalizeRemotePath(doc.remotePath))
    trackedPaths.add(paths.legacyDocPath(doc.id))
  }
  for (const item of nextTombstones) {
    trackedPaths.add(paths.legacyDocPath(item.id))
  }

  const folderByDir = new Map(
    [...mergedFolders.values()]
      .filter((folder) => folder.remoteDir)
      .map((folder) => [normalizeRemotePath(folder.remoteDir).toLowerCase(), folder])
  )
  const folderByName = new Map(
    [...mergedFolders.values()].map((folder) => [folder.name, folder])
  )

  function ensureFolderFromGitHub(folderName, dirPath) {
    const normalizedDir = normalizeRemotePath(dirPath)
    let folder = folderByDir.get(normalizedDir.toLowerCase()) || folderByName.get(folderName)
    if (!folder) {
      const nowFolder = Date.now()
      folder = {
        id: makeId(),
        name: folderName,
        createdAt: nowFolder,
        updatedAt: nowFolder,
        remoteDir: normalizedDir
      }
      mergedFolders.set(folder.id, folder)
      folderByDir.set(normalizedDir.toLowerCase(), folder)
      folderByName.set(folderName, folder)
    }
    return folder
  }

  // 同步 GitHub 侧通过 .gitkeep 创建的空文件夹
  for (const keep of gitkeepDirs) {
    if (obsoleteKeepDirs.has(normalizeRemotePath(keep.dirPath))) continue
    ensureFolderFromGitHub(keep.folderName, keep.dirPath)
  }

  // 同步 GitHub 侧手动创建的 .md 文件（子目录自动映射为文件夹）
  for (const file of remoteMdFiles) {
    if (trackedPaths.has(file.path)) continue
    try {
      const downloaded = await getRemoteFile(effectiveSettings, parsed, file.path)
      if (downloaded === null) continue

      const rel = paths.prefix ? file.path.slice(paths.prefix.length) : file.path
      const segments = rel.split('/').filter(Boolean)
      let folderId = null
      if (segments.length > 1 && segments[0] !== 'docs') {
        const folderName = segments[0]
        const targetFolder = ensureFolderFromGitHub(folderName, `${paths.prefix}${folderName}`)
        folderId = targetFolder.id
      }

      const now = Date.now()
      const fileStem = (file.path.split('/').pop() || '').replace(/\.(md|markdown)$/i, '').trim()
      const importedDoc = {
        id: makeId(),
        title: titleForRemoteFile(file.path, downloaded.text),
        titleLocked: Boolean(fileStem),
        folderId,
        createdAt: now,
        updatedAt: now,
        remotePath: file.path,
        remoteSha: downloaded.sha || file.sha
      }
      setContent(importedDoc.id, downloaded.text)
      merged.set(importedDoc.id, importedDoc)
      trackedPaths.add(file.path)
      result.pulled += 1
    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  // ==================== 4. 维护空文件夹 .gitkeep（非空或已删除目录清理 .gitkeep） ====================
  const nonEmptyFolderIds = new Set(
    [...merged.values()].map((doc) => doc.folderId).filter(Boolean)
  )
  let folderKeepChanged = false

  for (const folder of mergedFolders.values()) {
    const dir = folder.remoteDir ? normalizeRemotePath(folder.remoteDir) : ''
    if (!dir) continue
    const keepPath = `${dir}/.gitkeep`
    const keepSha = allBlobsByPath.get(keepPath)
    const isEmpty = !nonEmptyFolderIds.has(folder.id)

    try {
      if (isEmpty && !keepSha) {
        const newSha = await putRemoteFile(
          effectiveSettings,
          parsed,
          keepPath,
          '',
          `chore(sujian): create folder ${folder.name}`,
          null
        )
        allBlobsByPath.set(keepPath, newSha || '')
        folderKeepChanged = true
      } else if (!isEmpty && keepSha) {
        await deleteRemoteFile(
          effectiveSettings,
          parsed,
          keepPath,
          `chore(sujian): clean .gitkeep in ${folder.name}`,
          keepSha
        )
        allBlobsByPath.delete(keepPath)
        folderKeepChanged = true
      }
    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  for (const deadDir of obsoleteKeepDirs) {
    const keepPath = `${deadDir}/.gitkeep`
    const keepSha = allBlobsByPath.get(keepPath)
    if (!keepSha) continue
    try {
      await deleteRemoteFile(
        effectiveSettings,
        parsed,
        keepPath,
        `chore(sujian): remove folder ${deadDir}`,
        keepSha
      )
      allBlobsByPath.delete(keepPath)
      folderKeepChanged = true
    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  // ==================== 5. 落盘本地索引并写回 meta.json ====================
  const docs = [...merged.values()].sort((a, b) => b.updatedAt - a.updatedAt)
  const folders = [...mergedFolders.values()].sort((a, b) => a.createdAt - b.createdAt)
  const nextFolderTombstones = [...folderTombstones].map(([id, deletedAt]) => ({ id, deletedAt }))

  setAllDocs(docs)
  setDocTombstones(nextTombstones)
  setFolders(folders)
  setFolderTombstones(nextFolderTombstones)

  const changed =
    !hadRemoteMeta ||
    folderKeepChanged ||
    result.pulled > 0 ||
    result.pushed > 0 ||
    result.deletedLocal > 0 ||
    result.deletedRemote > 0 ||
    JSON.stringify(remote.docs) !== JSON.stringify(docs) ||
    JSON.stringify(remote.folders) !== JSON.stringify(folders)

  if (changed) {
    await putRemoteFile(
      effectiveSettings,
      parsed,
      paths.metaPath,
      JSON.stringify(
        {
          version: 2,
          docs,
          tombstones: nextTombstones,
          folders,
          folderTombstones: nextFolderTombstones
        },
        null,
        2
      ),
      hadRemoteMeta ? 'chore(sujian): sync meta.json' : 'chore(sujian): init meta.json',
      metaFile?.sha
    )
  }

  return result
}
