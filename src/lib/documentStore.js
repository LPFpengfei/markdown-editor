import {
  kvGet,
  kvPut,
  kvDelete,
  readAllDocs,
  writeDoc,
  deleteDoc,
  STORAGE_KEYS
} from './idb'
import { makeId, titleFromMarkdown } from './markdown'

const LEGACY = {
  index: 'sujian:docs:index',
  current: 'sujian:docs:current',
  tombstones: 'sujian:docs:tombstones',
  single: 'sujian:doc',
  contentPrefix: 'sujian:docs:content:'
}

let docs = []
let contents = new Map()
let docTombstones = []
let folders = []
let folderTombstones = []
let currentId = ''
let initialized = false
let errorListener = null

function reportError(error) {
  errorListener?.(error)
}

function plainSnapshot(list) {
  return list.map((item) => ({ ...item }))
}

function run(task) {
  task().catch(reportError)
}

export function setStorageErrorListener(listener) {
  errorListener = listener
}

export function sortByUpdatedAt(list) {
  return [...list].sort((a, b) => b.updatedAt - a.updatedAt)
}

export function sortByCreatedAt(list) {
  return [...list].sort((a, b) => a.createdAt - b.createdAt)
}

function persistIndex() {
  run(() => kvPut(STORAGE_KEYS.docsIndex, plainSnapshot(docs)))
}

function migrateLegacy(welcomeMarkdown) {
  const rawIndex = localStorage.getItem(LEGACY.index)
  const rawSingle = localStorage.getItem(LEGACY.single)
  if (!rawIndex && rawSingle === null) return false
  try {
    if (rawIndex) {
      docs = JSON.parse(rawIndex).filter((item) => item && item.id)
      docTombstones = JSON.parse(localStorage.getItem(LEGACY.tombstones) ?? '[]')
      currentId = localStorage.getItem(LEGACY.current) ?? ''
      const legacyKeys = []
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index)
        if (key?.startsWith(LEGACY.contentPrefix)) {
          contents.set(key.slice(LEGACY.contentPrefix.length), localStorage.getItem(key) ?? '')
          legacyKeys.push(key)
        }
      }
      legacyKeys.forEach((key) => localStorage.removeItem(key))
    } else {
      const markdown = rawSingle ?? welcomeMarkdown
      const meta = {
        id: makeId(),
        title: titleFromMarkdown(markdown),
        titleLocked: false,
        folderId: null,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
      docs = [meta]
      contents.set(meta.id, markdown)
      currentId = meta.id
    }
  } finally {
    localStorage.removeItem(LEGACY.index)
    localStorage.removeItem(LEGACY.current)
    localStorage.removeItem(LEGACY.tombstones)
    localStorage.removeItem(LEGACY.single)
  }
  return true
}

export async function loadLibrary(welcomeMarkdown) {
  if (initialized) {
    return {
      docs: sortByUpdatedAt(docs),
      currentId,
      content: contents.get(currentId) ?? '',
      folders: sortByCreatedAt(folders)
    }
  }

  const [index, current, tombstones, folderList, folderTombstoneList, allContents] =
    await Promise.all([
      kvGet(STORAGE_KEYS.docsIndex),
      kvGet(STORAGE_KEYS.docsCurrent),
      kvGet(STORAGE_KEYS.docsTombstones),
      kvGet(STORAGE_KEYS.docsFolders),
      kvGet(STORAGE_KEYS.docsFolderTombstones),
      readAllDocs()
    ])

  // 与目标站一致：仅当 IndexedDB 中既没有索引也没有文档内容时，才尝试迁移旧数据。
  const migrated = !index && allContents.size === 0 && migrateLegacy(welcomeMarkdown)
  if (!migrated) {
    docs = (index ?? []).filter((item) => item && item.id)
    currentId = current ?? ''
    docTombstones = (tombstones ?? []).filter((item) => item && item.id)
    folders = (folderList ?? []).filter((item) => item && item.id)
    folderTombstones = (folderTombstoneList ?? []).filter((item) => item && item.id)
    contents = allContents
  }

  if (docs.length === 0) {
    const meta = {
      id: makeId(),
      title: titleFromMarkdown(welcomeMarkdown),
      titleLocked: false,
      folderId: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    docs = [meta]
    contents.set(meta.id, welcomeMarkdown)
    currentId = meta.id
  }

  if (!docs.some((item) => item.id === currentId)) {
    currentId = sortByUpdatedAt(docs)[0].id
  }

  const validIds = new Set(docs.map((item) => item.id))
  for (const id of [...contents.keys()]) {
    if (!validIds.has(id)) {
      contents.delete(id)
      run(() => deleteDoc(id))
    }
  }

  run(async () => {
    await kvPut(STORAGE_KEYS.docsIndex, plainSnapshot(docs))
    await kvPut(STORAGE_KEYS.docsCurrent, currentId)
    await kvPut(STORAGE_KEYS.docsTombstones, docTombstones)
    await kvPut(STORAGE_KEYS.docsFolders, plainSnapshot(folders))
    await kvPut(STORAGE_KEYS.docsFolderTombstones, folderTombstones)
    for (const [id, content] of contents) await writeDoc(id, content)
    await kvDelete('sujian:doc')
  })

  initialized = true
  return {
    docs: sortByUpdatedAt(docs),
    currentId,
    content: contents.get(currentId) ?? '',
    folders: sortByCreatedAt(folders)
  }
}

export function getContent(id) {
  return contents.get(id) ?? ''
}

export function createDocument(markdown, title, folderId) {
  const meta = {
    id: makeId(),
    title: title ?? titleFromMarkdown(markdown),
    titleLocked: Boolean(title),
    folderId: folderId ?? null,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
  contents.set(meta.id, markdown)
  docs = sortByUpdatedAt([meta, ...docs])
  persistIndex()
  run(() => writeDoc(meta.id, markdown))
  return { docs: [...docs], meta }
}

export function updateDocumentContent(list, id, markdown) {
  if ((contents.get(id) ?? '') === markdown) return list
  contents.set(id, markdown)
  run(() => writeDoc(id, markdown))
  docs = sortByUpdatedAt(
    list.map((item) =>
      item.id === id
        ? {
            ...item,
            updatedAt: Date.now(),
            title: item.titleLocked ? item.title : titleFromMarkdown(markdown)
          }
        : item
    )
  )
  persistIndex()
  return [...docs]
}

export function renameDocument(list, id, title) {
  const nextTitle = title.trim()
  if (!nextTitle) return list
  docs = list.map((item) =>
    item.id === id ? { ...item, title: nextTitle, titleLocked: true, updatedAt: Date.now() } : item
  )
  persistIndex()
  return [...docs]
}

export function deleteDocument(list, id) {
  contents.delete(id)
  run(() => deleteDoc(id))
  addDocTombstone(id)
  docs = list.filter((item) => item.id !== id)
  persistIndex()
  return [...docs]
}

export function moveDocument(list, id, folderId) {
  docs = list.map((item) =>
    item.id === id ? { ...item, folderId, updatedAt: Date.now() } : item
  )
  persistIndex()
  return [...docs]
}

export function setCurrentId(id) {
  currentId = id
  run(() => kvPut(STORAGE_KEYS.docsCurrent, id))
}

export function getFolders() {
  return sortByCreatedAt(folders)
}

export function createFolder(name) {
  const folder = {
    id: makeId(),
    name: name.trim() || '未命名文件夹',
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
  folders = sortByCreatedAt([...folders, folder])
  run(() => kvPut(STORAGE_KEYS.docsFolders, plainSnapshot(folders)))
  return folder
}

export function renameFolder(id, name) {
  const nextName = name.trim()
  if (!nextName) return sortByCreatedAt(folders)
  folders = sortByCreatedAt(
    folders.map((item) => (item.id === id ? { ...item, name: nextName, updatedAt: Date.now() } : item))
  )
  run(() => kvPut(STORAGE_KEYS.docsFolders, plainSnapshot(folders)))
  return [...folders]
}

export function deleteFolder(list, id) {
  folders = folders.filter((item) => item.id !== id)
  run(() => kvPut(STORAGE_KEYS.docsFolders, plainSnapshot(folders)))
  addFolderTombstone(id)
  docs = list.map((item) => (item.folderId === id ? { ...item, folderId: null } : item))
  persistIndex()
  return [...docs]
}

export function getAllDocs() {
  return [...docs]
}

export function setAllDocs(list) {
  docs = list
  persistIndex()
}

export function setContent(id, content) {
  contents.set(id, content)
  run(() => writeDoc(id, content))
}

export function removeContent(id) {
  contents.delete(id)
  run(() => deleteDoc(id))
}

export function getDocTombstones() {
  return [...docTombstones]
}

export function setDocTombstones(list) {
  docTombstones = list
  run(() => kvPut(STORAGE_KEYS.docsTombstones, docTombstones))
}

export function addDocTombstone(id) {
  docTombstones = [...docTombstones.filter((item) => item.id !== id), { id, deletedAt: Date.now() }]
  run(() => kvPut(STORAGE_KEYS.docsTombstones, docTombstones))
}

export function getFolderTombstones() {
  return [...folderTombstones]
}

export function setFolderTombstones(list) {
  folderTombstones = list
  run(() => kvPut(STORAGE_KEYS.docsFolderTombstones, folderTombstones))
}

export function addFolderTombstone(id) {
  folderTombstones = [
    ...folderTombstones.filter((item) => item.id !== id),
    { id, deletedAt: Date.now() }
  ]
  run(() => kvPut(STORAGE_KEYS.docsFolderTombstones, folderTombstones))
}

export function setFolders(list) {
  folders = sortByCreatedAt(list)
  run(() => kvPut(STORAGE_KEYS.docsFolders, plainSnapshot(folders)))
}

export function getCurrentId() {
  return currentId
}

export function getContentMap() {
  return new Map(contents)
}

export function replaceContentMap(next) {
  contents = next
}
