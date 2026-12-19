/**
 * 文档时光机：本地版本快照与行级可视化 Diff。
 * 复用现有 IndexedDB `sujian` v1 的 `kv` store（键前缀 `docs:snapshots:`），
 * 不修改数据库版本，单文档最多保留 30 条快照。
 */

import { kvDelete, kvGet, kvPut } from './idb.js'
import { computeStats, makeId } from './markdown.js'

const MAX_SNAPSHOTS_PER_DOC = 30
const AUTO_SNAPSHOT_INTERVAL_MS = 2 * 60 * 1000
const AUTO_SNAPSHOT_MIN_DELTA = 30

function snapshotKey(docId) {
  return `docs:snapshots:${docId}`
}

export async function listSnapshots(docId) {
  if (!docId) return []
  try {
    const items = await kvGet(snapshotKey(docId))
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

export async function saveSnapshot(docId, markdown, { label = '', auto = false } = {}) {
  if (!docId) return []
  const existing = await listSnapshots(docId)
  const latest = existing[0]
  const content = String(markdown || '')

  // 与上一条完全一致时自动快照直接跳过
  if (auto && latest && latest.content === content) {
    return existing
  }

  const stats = computeStats(content)
  const prevWords = latest ? latest.words : 0
  const entry = {
    id: makeId(),
    createdAt: Date.now(),
    label: label.trim() || (auto ? '自动快照' : '手动快照'),
    auto: Boolean(auto),
    words: stats.words,
    wordDelta: latest ? stats.words - prevWords : 0,
    content
  }

  const next = [entry, ...existing].slice(0, MAX_SNAPSHOTS_PER_DOC)
  await kvPut(snapshotKey(docId), next)
  return next
}

/**
 * 节流自动快照：仅在距离上次快照超过 2 分钟且字数/内容变化显著时落盘。
 */
export async function maybeAutoSnapshot(docId, markdown) {
  if (!docId || !markdown || !markdown.trim()) return false
  const existing = await listSnapshots(docId)
  const latest = existing[0]
  if (latest) {
    if (latest.content === markdown) return false
    const elapsed = Date.now() - latest.createdAt
    const delta = Math.abs(markdown.length - latest.content.length)
    if (elapsed < AUTO_SNAPSHOT_INTERVAL_MS || delta < AUTO_SNAPSHOT_MIN_DELTA) {
      return false
    }
  }
  await saveSnapshot(docId, markdown, { label: '自动快照', auto: true })
  return true
}

export async function deleteSnapshot(docId, snapshotId) {
  const existing = await listSnapshots(docId)
  const next = existing.filter((item) => item.id !== snapshotId)
  await kvPut(snapshotKey(docId), next)
  return next
}

export async function clearDocumentSnapshots(docId) {
  if (!docId) return
  try {
    await kvDelete(snapshotKey(docId))
  } catch {
    // 清理失败不阻断文档删除主流程
  }
}

/**
 * 轻量 LCS 行级 Diff 算法：把历史快照与当前文档做逐行对比。
 */
export function computeLineDiff(oldText, newText) {
  const a = String(oldText || '').split('\n')
  const b = String(newText || '').split('\n')

  // 超大文档快速回退（防止 O(N*M) 内存膨胀）
  if (a.length * b.length > 120_000) {
    const out = []
    const max = Math.max(a.length, b.length)
    for (let i = 0; i < max; i += 1) {
      if (a[i] === b[i]) {
        out.push({ type: 'same', text: a[i] })
      } else {
        if (a[i] !== undefined) out.push({ type: 'remove', text: a[i] })
        if (b[i] !== undefined) out.push({ type: 'add', text: b[i] })
      }
    }
    return out
  }

  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1))

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1
      else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1]
    }
  }

  const diff = []
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      diff.push({ type: 'same', text: a[i] })
      i += 1
      j += 1
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({ type: 'remove', text: a[i] })
      i += 1
    } else {
      diff.push({ type: 'add', text: b[j] })
      j += 1
    }
  }
  while (i < m) {
    diff.push({ type: 'remove', text: a[i] })
    i += 1
  }
  while (j < n) {
    diff.push({ type: 'add', text: b[j] })
    j += 1
  }

  return diff
}
