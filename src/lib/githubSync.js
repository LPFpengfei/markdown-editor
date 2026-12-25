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
 * 复用与 WebDAV 一致的 meta.json (v2) + docs/<id>.md 结构与墓碑合并算法：
 * - 所有请求仅在浏览器与 api.github.com 之间直连，本站不经手、不存储任何文档与 Token；
 * - 测试连接与同步前主动校验仓库 visibility（private 字段），公开仓库默认拦截并强提示风险。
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

function resolveRemotePaths(settings) {
  const dir = normalizeDir(settings.dir)
  const prefix = dir ? `${dir}/` : ''
  return {
    dir,
    prefix,
    metaPath: `${prefix}meta.json`,
    docsPrefix: `${prefix}docs/`,
    docPath: (id) => `${prefix}docs/${id}.md`
  }
}

function normalizeRemotePath(filePath) {
  return String(filePath || '')
    .trim()
    .replace(/^\/+/, '')
}

function resolveDocRemotePath(paths, doc) {
  if (doc?.remotePath) return normalizeRemotePath(doc.remotePath)
  return paths.docPath(doc.id)
}

function titleForRemoteFile(filePath, markdown) {
  const headingMatch = String(markdown || '').match(/^\s*#\s+(.+?)\s*$/m)
  if (headingMatch?.[1]) return headingMatch[1].trim()
  const base = String(filePath || '').split('/').pop() || ''
  const stem = base.replace(/\.(md|markdown)$/i, '').trim()
  return stem || titleFromMarkdown(markdown)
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

async function deleteRemoteFile(settings, parsed, filePath, commitMessage) {
  const branch = String(settings.branch || 'main').trim() || 'main'
  const existing = await getRemoteFile(settings, parsed, filePath)
  if (!existing?.sha) return

  const encoded = encodePathSegments(filePath)
  const response = await githubRequest(
    settings,
    'DELETE',
    `/repos/${parsed.owner}/${parsed.repo}/contents/${encoded}`,
    {
      message: commitMessage,
      sha: existing.sha,
      branch
    }
  )

  if (!response.ok && response.status !== 404) {
    throw new Error(`删除「${filePath}」失败：${await describeGitHubError(response)}`)
  }
}

/**
 * 列出仓库同步目录下所有可见的 .md / .markdown 文件（单次 Git Tree 请求）。
 * 用于自动发现用户在 GitHub 网页或本地 Git 手动创建的 Markdown 文件（如 sujian/测试.md）。
 */
async function listRemoteMarkdownFiles(settings, parsed, paths) {
  const branch = String(settings.branch || 'main').trim() || 'main'
  const response = await githubRequest(
    settings,
    'GET',
    `/repos/${parsed.owner}/${parsed.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`
  )

  // 空仓库或目标分支尚未初始化时返回 404/409，视为暂无远端文件
  if (response.status === 404 || response.status === 409) return []
  if (!response.ok) {
    throw new Error(`扫描仓库文件失败：${await describeGitHubError(response)}`)
  }

  const data = await response.json()
  if (!Array.isArray(data?.tree)) return []

  return data.tree
    .filter((entry) => {
      if (entry?.type !== 'blob' || typeof entry.path !== 'string') return false
      const normalized = normalizeRemotePath(entry.path)
      if (!/\.(md|markdown)$/i.test(normalized)) return false
      if (paths.prefix && !normalized.startsWith(paths.prefix)) return false
      const rel = paths.prefix ? normalized.slice(paths.prefix.length) : normalized
      if (!rel || rel.split('/').some((seg) => seg.startsWith('.'))) return false
      return true
    })
    .map((entry) => ({
      path: normalizeRemotePath(entry.path),
      sha: entry.sha || ''
    }))
}

/**
 * 执行一次完整的 GitHub 仓库双向同步。
 * 同步前强制检查仓库可见性：公开仓库除非用户明确勾选风险确认，否则阻断上传。
 * 同时兼容 meta.json (v2) 托管文档与用户在仓库同步目录下手动创建的独立 .md 文件。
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

  const [metaFile, remoteMdFiles] = await Promise.all([
    getRemoteFile(effectiveSettings, parsed, paths.metaPath),
    listRemoteMarkdownFiles(effectiveSettings, parsed, paths)
  ])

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

  const remoteFileByPath = new Map(remoteMdFiles.map((item) => [item.path, item]))
  const localDocs = getAllDocs()
  const localTombstones = getDocTombstones()
  const localMap = new Map(localDocs.map((doc) => [doc.id, doc]))
  const remoteMap = new Map(remote.docs.map((doc) => [doc.id, doc]))
  const tombstones = new Map()
  for (const item of [...localTombstones, ...remote.tombstones]) {
    tombstones.set(item.id, Math.max(tombstones.get(item.id) ?? 0, item.deletedAt))
  }

  const merged = new Map()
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
      const targetDoc = remoteDoc || local
      const targetPath = targetDoc ? resolveDocRemotePath(paths, targetDoc) : paths.docPath(id)
      deletedPaths.add(targetPath)
      if (local) {
        removeContent(id)
        result.deletedLocal += 1
      }
      if (remoteDoc || remoteFileByPath.has(targetPath)) {
        await deleteRemoteFile(
          effectiveSettings,
          parsed,
          targetPath,
          `docs(sujian): delete ${targetDoc?.title || id}`
        )
        remoteFileByPath.delete(targetPath)
        result.deletedRemote += 1
      }
      continue
    }

    tombstones.delete(id)
    if (!latest) continue

    const docPath = resolveDocRemotePath(paths, latest)
    const remoteTreeEntry = remoteFileByPath.get(docPath)

    try {
      if (local && remoteDoc) {
        if (local.updatedAt > remoteDoc.updatedAt) {
          const newSha = await putRemoteFile(
            effectiveSettings,
            parsed,
            docPath,
            getContent(id),
            `docs(sujian): update ${local.title || id}`,
            remoteTreeEntry?.sha
          )
          merged.set(id, local.remotePath ? { ...local, remoteSha: newSha || local.remoteSha } : local)
          result.pushed += 1
        } else if (remoteDoc.updatedAt > local.updatedAt) {
          const downloaded = await getRemoteFile(effectiveSettings, parsed, docPath)
          if (downloaded !== null) {
            setContent(id, downloaded.text)
            merged.set(
              id,
              remoteDoc.remotePath
                ? { ...remoteDoc, remoteSha: downloaded.sha || remoteDoc.remoteSha }
                : remoteDoc
            )
            result.pulled += 1
          } else {
            merged.set(id, latest)
            result.errors.push(`远端缺少「${remoteDoc.title}」的内容文件，已跳过`)
          }
        } else if (
          latest.remotePath &&
          remoteTreeEntry?.sha &&
          latest.remoteSha &&
          remoteTreeEntry.sha !== latest.remoteSha
        ) {
          // 用户直接在 GitHub 网页编辑了独立的 .md 文件，按新 SHA 拉回最新内容
          const downloaded = await getRemoteFile(effectiveSettings, parsed, docPath)
          if (downloaded !== null) {
            setContent(id, downloaded.text)
            merged.set(id, {
              ...latest,
              updatedAt: Date.now(),
              title: latest.titleLocked ? latest.title : titleForRemoteFile(docPath, downloaded.text),
              remoteSha: downloaded.sha || remoteTreeEntry.sha
            })
            result.pulled += 1
          } else {
            merged.set(id, latest)
          }
        } else {
          merged.set(id, latest)
        }
      } else if (local) {
        const newSha = await putRemoteFile(
          effectiveSettings,
          parsed,
          docPath,
          getContent(id),
          `docs(sujian): upload ${local.title || id}`,
          remoteTreeEntry?.sha
        )
        merged.set(id, local.remotePath ? { ...local, remoteSha: newSha || local.remoteSha } : local)
        result.pushed += 1
      } else if (remoteDoc) {
        const downloaded = await getRemoteFile(effectiveSettings, parsed, docPath)
        if (downloaded !== null) {
          setContent(id, downloaded.text)
          merged.set(
            id,
            remoteDoc.remotePath
              ? { ...remoteDoc, remoteSha: downloaded.sha || remoteDoc.remoteSha }
              : remoteDoc
          )
          result.pulled += 1
        } else {
          merged.set(id, remoteDoc)
          result.errors.push(`远端缺少「${remoteDoc.title}」的内容文件，已跳过`)
        }
      }
    } catch (error) {
      merged.set(id, latest)
      result.errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  const nextTombstones = [...tombstones].map(([id, deletedAt]) => ({ id, deletedAt }))

  const folderTombstones = new Map()
  for (const item of [...getFolderTombstones(), ...remote.folderTombstones]) {
    folderTombstones.set(item.id, Math.max(folderTombstones.get(item.id) ?? 0, item.deletedAt))
  }
  const localFolders = new Map(getFolders().map((folder) => [folder.id, folder]))
  const remoteFolders = new Map(remote.folders.map((folder) => [folder.id, folder]))
  const mergedFolders = new Map()
  for (const id of new Set([...localFolders.keys(), ...remoteFolders.keys()])) {
    const local = localFolders.get(id)
    const remoteFolder = remoteFolders.get(id)
    const deletedAt = folderTombstones.get(id)
    const latest = remoteFolder
      ? local && local.updatedAt >= remoteFolder.updatedAt
        ? local
        : remoteFolder
      : local
    if (deletedAt !== undefined && (!latest || deletedAt >= latest.updatedAt)) continue
    folderTombstones.delete(id)
    if (latest) mergedFolders.set(id, latest)
  }

  // 自动发现仓库同步目录下未被 meta.json 托管的独立 .md 文件（例如手动创建的 sujian/测试.md）
  const trackedPaths = new Set(deletedPaths)
  for (const doc of merged.values()) {
    trackedPaths.add(resolveDocRemotePath(paths, doc))
  }
  for (const item of nextTombstones) {
    trackedPaths.add(paths.docPath(item.id))
  }

  const folderByName = new Map(
    [...mergedFolders.values()].map((folder) => [folder.name, folder])
  )

  for (const file of remoteMdFiles) {
    if (trackedPaths.has(file.path)) continue
    try {
      const downloaded = await getRemoteFile(effectiveSettings, parsed, file.path)
      if (downloaded === null) continue

      const rel = paths.prefix ? file.path.slice(paths.prefix.length) : file.path
      const segments = rel.split('/').filter(Boolean)
      let folderId = null
      // 若文件位于子目录（非内部 docs/ 目录），自动匹配或归入同名文件夹
      if (segments.length > 1 && segments[0] !== 'docs') {
        const folderName = segments[0]
        let targetFolder = folderByName.get(folderName)
        if (!targetFolder) {
          const nowFolder = Date.now()
          targetFolder = {
            id: makeId(),
            name: folderName,
            createdAt: nowFolder,
            updatedAt: nowFolder
          }
          mergedFolders.set(targetFolder.id, targetFolder)
          folderByName.set(folderName, targetFolder)
        }
        folderId = targetFolder.id
      }

      const now = Date.now()
      const importedDoc = {
        id: makeId(),
        title: titleForRemoteFile(file.path, downloaded.text),
        titleLocked: false,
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

  for (const [id, doc] of merged) {
    if (doc.folderId && !mergedFolders.has(doc.folderId)) {
      merged.set(id, { ...doc, folderId: null })
    }
  }

  const docs = [...merged.values()].sort((a, b) => b.updatedAt - a.updatedAt)
  const folders = [...mergedFolders.values()].sort((a, b) => a.createdAt - b.createdAt)
  const nextFolderTombstones = [...folderTombstones].map(([id, deletedAt]) => ({ id, deletedAt }))

  setAllDocs(docs)
  setDocTombstones(nextTombstones)
  setFolders(folders)
  setFolderTombstones(nextFolderTombstones)

  const changed =
    !hadRemoteMeta ||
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
