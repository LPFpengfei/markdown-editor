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
import { toast } from './toast.js'

/**
 * WebDAV 同步服务。
 *
 * 目标站把「文档元数据 / 内容 / 墓碑 / 文件夹」四类数据合并后写入远端
 * meta.json，文档正文单独存放在 docs/<id>.md。这里的读取与合并顺序必须与
 * 目标站保持一致，否则多设备来回同步会产生误删或旧数据覆盖。
 */

export const WEBDAV_STORAGE_KEY = 'sujian:webdav'
export const WEBDAV_LAST_KEY = 'sujian:webdav:last'
export const WEBDAV_TIMEOUT = 15000
export const WEBDAV_AUTO_SYNC_INTERVAL = 5 * 60 * 1000

export const DEFAULT_WEBDAV_SETTINGS = {
  url: '',
  username: '',
  password: '',
  dir: '/sujian',
  autoSync: false
}

export function loadWebDavSettings() {
  try {
    const raw = localStorage.getItem(WEBDAV_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_WEBDAV_SETTINGS }
    return { ...DEFAULT_WEBDAV_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_WEBDAV_SETTINGS }
  }
}

export function saveWebDavSettings(settings) {
  localStorage.setItem(WEBDAV_STORAGE_KEY, JSON.stringify(settings))
}

export function loadLastSync() {
  try {
    const raw = localStorage.getItem(WEBDAV_LAST_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveLastSync(record) {
  localStorage.setItem(WEBDAV_LAST_KEY, JSON.stringify(record))
}

export function formatSyncTime(timestamp) {
  const diff = Date.now() - timestamp
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`

  const date = new Date(timestamp)
  const now = new Date()
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('zh-CN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

function basicAuth(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`)
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return `Basic ${btoa(binary)}`
}

function resolveUrls(settings) {
  const base = `${settings.url.trim().replace(/\/+$/, '')}/`
  const dir = (settings.dir.trim() || '/sujian').replace(/^\/+|\/+$/g, '')
  return {
    dirUrl: `${base}${dir}`,
    metaUrl: `${base}${dir}/meta.json`,
    docUrl: (id) => `${base}${dir}/docs/${encodeURIComponent(id)}.md`
  }
}

async function request(settings, method, url, body, extraHeaders) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), WEBDAV_TIMEOUT)
  try {
    return await fetch(url, {
      method,
      credentials: 'omit',
      signal: controller.signal,
      headers: {
        Authorization: basicAuth(settings.username, settings.password),
        ...(body !== undefined ? { 'Content-Type': 'text/plain; charset=utf-8' } : {}),
        ...extraHeaders
      },
      body
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('请求超时：服务器未在 15 秒内响应')
    }
    throw new Error('网络请求失败：请检查服务器地址，以及服务器是否允许浏览器跨域访问（CORS）')
  } finally {
    clearTimeout(timer)
  }
}

function describeStatus(response) {
  if (response.status === 401 || response.status === 403) {
    return '认证失败：请检查用户名与密码/应用授权码'
  }
  return `服务器返回 ${response.status} ${response.statusText}`
}

export async function testConnection(settings) {
  const response = await request(settings, 'PROPFIND', settings.url.trim(), undefined, {
    Depth: '0'
  })
  if (!(response.status === 207 || response.status === 200)) {
    throw new Error(describeStatus(response))
  }
}

async function ensureRemoteDirs(settings) {
  const base = settings.url.trim().replace(/\/+$/, '')
  const segments = [
    ...(settings.dir.trim() || '/sujian').replace(/^\/+|\/+$/g, '').split('/'),
    'docs'
  ]
  let url = base
  for (const segment of segments) {
    url += `/${segment}`
    const response = await request(settings, 'MKCOL', url)
    if (![201, 200, 204, 405].includes(response.status)) {
      throw new Error(`创建远程目录失败：${describeStatus(response)}`)
    }
  }
}

async function readRemoteMeta(settings) {
  const response = await request(settings, 'GET', resolveUrls(settings).metaUrl)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`读取远程索引失败：${describeStatus(response)}`)
  try {
    const data = await response.json()
    return {
      version: data.version ?? 1,
      docs: Array.isArray(data.docs) ? data.docs : [],
      tombstones: Array.isArray(data.tombstones) ? data.tombstones : [],
      folders: Array.isArray(data.folders) ? data.folders : [],
      folderTombstones: Array.isArray(data.folderTombstones) ? data.folderTombstones : []
    }
  } catch {
    throw new Error('远程索引文件损坏（meta.json 不是合法 JSON）')
  }
}

async function writeRemoteMeta(settings, meta) {
  const response = await request(settings, 'PUT', resolveUrls(settings).metaUrl, JSON.stringify(meta, null, 2))
  if (!response.ok && response.status !== 201 && response.status !== 204) {
    throw new Error(`写入远程索引失败：${describeStatus(response)}`)
  }
}

async function uploadDoc(settings, doc) {
  const response = await request(
    settings,
    'PUT',
    resolveUrls(settings).docUrl(doc.id),
    getContent(doc.id)
  )
  if (!response.ok && response.status !== 201 && response.status !== 204) {
    throw new Error(`上传「${doc.title}」失败：${describeStatus(response)}`)
  }
}

async function downloadDoc(settings, id) {
  const response = await request(settings, 'GET', resolveUrls(settings).docUrl(id))
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`下载文档失败：${describeStatus(response)}`)
  return response.text()
}

async function deleteRemoteDoc(settings, id) {
  const response = await request(settings, 'DELETE', resolveUrls(settings).docUrl(id))
  if (!response.ok && response.status !== 404) {
    throw new Error(`删除远程文档失败：${describeStatus(response)}`)
  }
}

/**
 * 执行一次完整同步。
 *
 * 合并规则（与目标站一致）：
 * - 文档按 updatedAt 取较大者，时间相同优先本地；
 * - 墓碑时间晚于文档 updatedAt 时，双方都删除；
 * - 只存在于一侧的文档同步到另一侧；
 * - 已删除文件夹下的文档 folderId 置空后再上传。
 */
export async function syncNow(settings = loadWebDavSettings()) {
  const result = {
    pulled: 0,
    pushed: 0,
    deletedLocal: 0,
    deletedRemote: 0,
    errors: []
  }

  await ensureRemoteDirs(settings)
  const remote = await readRemoteMeta(settings)
  const localDocs = getAllDocs()
  const localTombstones = getDocTombstones()

  if (!remote) {
    for (const doc of localDocs) await uploadDoc(settings, doc)
    await writeRemoteMeta(settings, {
      version: 2,
      docs: localDocs,
      tombstones: localTombstones,
      folders: getFolders(),
      folderTombstones: getFolderTombstones()
    })
    result.pushed = localDocs.length
    return result
  }

  const localMap = new Map(localDocs.map((doc) => [doc.id, doc]))
  const remoteMap = new Map(remote.docs.map((doc) => [doc.id, doc]))
  const tombstones = new Map()
  for (const item of [...localTombstones, ...remote.tombstones]) {
    tombstones.set(item.id, Math.max(tombstones.get(item.id) ?? 0, item.deletedAt))
  }

  const merged = new Map()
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
      if (local) {
        removeContent(id)
        result.deletedLocal += 1
      }
      if (remoteDoc) {
        await deleteRemoteDoc(settings, id)
        result.deletedRemote += 1
      }
      continue
    }
    tombstones.delete(id)
    if (!latest) continue

    try {
      if (local && remoteDoc) {
        if (local.updatedAt > remoteDoc.updatedAt) {
          await uploadDoc(settings, local)
          result.pushed += 1
        } else if (remoteDoc.updatedAt > local.updatedAt) {
          const content = await downloadDoc(settings, id)
          if (content !== null) {
            setContent(id, content)
            result.pulled += 1
          } else {
            result.errors.push(`远端缺少「${remoteDoc.title}」的内容文件，已跳过`)
          }
        }
        merged.set(id, latest)
      } else if (local) {
        await uploadDoc(settings, local)
        result.pushed += 1
        merged.set(id, local)
      } else if (remoteDoc) {
        const content = await downloadDoc(settings, id)
        if (content !== null) {
          setContent(id, content)
          merged.set(id, remoteDoc)
          result.pulled += 1
        } else {
          // 远端内容暂时缺失时保留索引，避免下一次写 meta.json 误删远端记录。
          merged.set(id, remoteDoc)
          result.errors.push(`远端缺少「${remoteDoc.title}」的内容文件，已跳过`)
        }
      }
    } catch (error) {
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

  await writeRemoteMeta(settings, {
    version: 2,
    docs,
    tombstones: nextTombstones,
    folders,
    folderTombstones: nextFolderTombstones
  })
  return result
}

export function summarizeSync(result) {
  const parts = []
  if (result.pulled) parts.push(`拉取 ${result.pulled}`)
  if (result.pushed) parts.push(`上传 ${result.pushed}`)
  if (result.deletedLocal) parts.push(`本地删除 ${result.deletedLocal}`)
  if (result.deletedRemote) parts.push(`远端删除 ${result.deletedRemote}`)
  const base = parts.length ? parts.join('，') : '无变更，已是最新'
  return result.errors.length ? `${base}；${result.errors.length} 项失败` : base
}

/**
 * 供 App 调用的一键同步入口：负责校验、提示、写入 last 记录。
 */
export async function runWebDavSync(settings = loadWebDavSettings()) {
  if (!settings.url.trim() || !settings.username.trim()) {
    toast.error('请先在同步设置中填写服务器地址与用户名')
    return { blocked: true }
  }

  try {
    const result = await syncNow(settings)
    const summary = summarizeSync(result)
    saveLastSync({ at: Date.now(), ok: result.errors.length === 0, summary })
    if (result.errors.length) {
      const suffix = result.errors.length > 1 ? ` 等 ${result.errors.length} 项` : ''
      toast.warning('同步完成，部分项目失败', {
        description: `${result.errors[0]}${suffix}`,
        duration: 8000
      })
    } else {
      toast.success('同步完成', { description: summary })
    }
    return result
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    saveLastSync({ at: Date.now(), ok: false, summary: message })
    toast.error('同步失败', { description: message, duration: 8000 })
    throw error
  }
}
