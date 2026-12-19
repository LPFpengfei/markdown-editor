const DB_NAME = 'sujian'
const DB_VERSION = 1
const DOCS_STORE = 'docs'
const KV_STORE = 'kv'

let dbPromise = null

export function openDatabase() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(DOCS_STORE)) db.createObjectStore(DOCS_STORE)
      if (!db.objectStoreNames.contains(KV_STORE)) db.createObjectStore(KV_STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB 打开失败'))
    request.onblocked = () =>
      reject(new Error('IndexedDB 被其他页面占用，请关闭多余的素笺标签页'))
  })
  dbPromise.catch(() => {
    dbPromise = null
  })
  return dbPromise
}

function toResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB 请求失败'))
  })
}

export async function kvGet(key) {
  const db = await openDatabase()
  return toResult(db.transaction(KV_STORE, 'readonly').objectStore(KV_STORE).get(key))
}

export async function kvPut(key, value) {
  const db = await openDatabase()
  await toResult(db.transaction(KV_STORE, 'readwrite').objectStore(KV_STORE).put(value, key))
}

export async function kvDelete(key) {
  const db = await openDatabase()
  await toResult(db.transaction(KV_STORE, 'readwrite').objectStore(KV_STORE).delete(key))
}

export async function readAllDocs() {
  const db = await openDatabase()
  const store = db.transaction(DOCS_STORE, 'readonly').objectStore(DOCS_STORE)
  const [keys, values] = await Promise.all([toResult(store.getAllKeys()), toResult(store.getAll())])
  const contents = new Map()
  keys.forEach((key, index) => {
    contents.set(String(key), String(values[index] ?? ''))
  })
  return contents
}

export async function writeDoc(id, content) {
  const db = await openDatabase()
  await toResult(db.transaction(DOCS_STORE, 'readwrite').objectStore(DOCS_STORE).put(content, id))
}

export async function deleteDoc(id) {
  const db = await openDatabase()
  await toResult(db.transaction(DOCS_STORE, 'readwrite').objectStore(DOCS_STORE).delete(id))
}

export const STORAGE_KEYS = {
  docsIndex: 'docs:index',
  docsCurrent: 'docs:current',
  docsTombstones: 'docs:tombstones',
  docsFolders: 'docs:folders',
  docsFolderTombstones: 'docs:folderTombstones'
}
