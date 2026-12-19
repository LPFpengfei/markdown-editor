import { toast } from './toast.js'

/**
 * 图床服务。
 *
 * 目标站的策略是：SVG 与小于 300KB 的图片直接内嵌；其余图片仅在最长边
 * 超过 1600px 时缩放，未缩放且小于 1MB 时保留原图；需要重编码时 PNG 仍
 * 输出 PNG，其余格式输出 JPEG 0.85。上传失败必须回退到内嵌，保证文档里
 * 始终有可用图片。
 */

export const IMAGEBED_STORAGE_KEY = 'sujian:imagebed'
export const IMAGEBED_CACHE_KEY = 'sujian:imagebed:cache'

export const DEFAULT_IMAGEBED_SETTINGS = {
  type: 'embed',
  smms: {
    endpoint: 'https://smms.app/api/v2/upload',
    token: ''
  },
  qiniu: {
    endpoint: 'https://upload.qiniup.com',
    accessKey: '',
    secretKey: '',
    bucket: '',
    domain: '',
    prefix: 'sujian/'
  }
}

export const QINIU_REGIONS = [
  ['https://upload.qiniup.com', '华东'],
  ['https://upload-z1.qiniup.com', '华北'],
  ['https://upload-z2.qiniup.com', '华南'],
  ['https://upload-na0.qiniup.com', '北美'],
  ['https://upload-as0.qiniup.com', '东南亚']
]

const MIME_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg'
}

export function loadImageBedSettings() {
  try {
    const raw = localStorage.getItem(IMAGEBED_STORAGE_KEY)
    // 目标站在无配置时直接返回默认对象，而不是创建副本。
    if (!raw) return DEFAULT_IMAGEBED_SETTINGS
    const data = JSON.parse(raw)
    return {
      type: data.type ?? 'embed',
      smms: { ...DEFAULT_IMAGEBED_SETTINGS.smms, ...data.smms },
      qiniu: { ...DEFAULT_IMAGEBED_SETTINGS.qiniu, ...data.qiniu }
    }
  } catch {
    return DEFAULT_IMAGEBED_SETTINGS
  }
}

export function saveImageBedSettings(settings) {
  localStorage.setItem(IMAGEBED_STORAGE_KEY, JSON.stringify(settings))
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(IMAGEBED_CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

function writeCache(hash, url) {
  const cache = readCache()
  cache[hash] = url
  const keys = Object.keys(cache)
  if (keys.length > 500) {
    keys.slice(0, 250).forEach((key) => delete cache[key])
  }
  localStorage.setItem(IMAGEBED_CACHE_KEY, JSON.stringify(cache))
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/**
 * 压缩图片并返回 data URI。
 * 注意：PNG 保持 PNG（避免透明背景变黑），其余格式转 JPEG 0.85。
 */
export async function compressImage(file, maxEdge = 1600) {
  const dataUrl = await readFileAsDataUrl(file)
  if (file.type === 'image/svg+xml' || file.size < 300 * 1024) return dataUrl

  const image = await new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = dataUrl
  })

  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight))
  if (scale >= 1 && file.size < 1024 * 1024) return dataUrl

  const width = Math.round(image.naturalWidth * scale)
  const height = Math.round(image.naturalHeight * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(image, 0, 0, width, height)
  if (file.type === 'image/png') return canvas.toDataURL('image/png')
  return canvas.toDataURL('image/jpeg', 0.85)
}

export function toBase64Url(input) {
  let encoded
  if (typeof input === 'string') {
    encoded = btoa(unescape(encodeURIComponent(input)))
  } else {
    const bytes = new Uint8Array(input)
    let binary = ''
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte)
    })
    encoded = btoa(binary)
  }
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function hmacSha1(secret, data) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  )
  return crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
}

export async function sha256Hex(file) {
  const buffer = await file.arrayBuffer()
  const digest = await crypto.subtle.digest('SHA-256', buffer)
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

async function buildQiniuToken(qiniu, key) {
  const policy = { scope: `${qiniu.bucket}:${key}`, deadline: Math.floor(Date.now() / 1000) + 3600 }
  const encodedPolicy = toBase64Url(JSON.stringify(policy))
  const signature = await hmacSha1(qiniu.secretKey, encodedPolicy)
  return `${qiniu.accessKey}:${toBase64Url(signature)}:${encodedPolicy}`
}

function qiniuExtension(file) {
  return MIME_EXTENSIONS[file.type] ?? 'png'
}

async function uploadToSmms(file, smms) {
  if (!smms.token) throw new Error('未填写 SM.MS Token')
  const form = new FormData()
  form.append('smfile', file)
  form.append('format', 'json')
  const response = await fetch(smms.endpoint, {
    method: 'POST',
    // bundle 直接使用 token 作为 Authorization，未拼接 "token " 前缀。
    headers: { Authorization: smms.token },
    body: form
  })
  const data = await response.json().catch(() => null)
  if (data?.success && data.data?.url) return data.data.url
  if (data?.code === 'image_repeated') {
    const match = /https?:\/\/\S+/.exec(data.message ?? '')
    if (match) return match[0]
  }
  throw new Error(data?.message || `HTTP ${response.status}`)
}

async function uploadToQiniu(file, qiniu, hash) {
  for (const [label, value] of [
    ['AccessKey', qiniu.accessKey],
    ['SecretKey', qiniu.secretKey],
    ['Bucket', qiniu.bucket],
    ['域名', qiniu.domain]
  ]) {
    if (!value) throw new Error(`未填写七牛${label}`)
  }

  const key = `${qiniu.prefix.replace(/\/?$/, '/')}${hash.slice(0, 16)}.${qiniuExtension(file)}`
  const token = await buildQiniuToken(qiniu, key)
  const form = new FormData()
  form.append('token', token)
  form.append('key', key)
  form.append('file', file)
  const response = await fetch(qiniu.endpoint, { method: 'POST', body: form })
  const data = await response.json().catch(() => null)
  if (response.ok && data?.key) {
    return `${qiniu.domain.replace(/\/+$/, '')}/${data.key}`
  }
  throw new Error(data?.error || `HTTP ${response.status}`)
}

/**
 * 把图片处理为 Markdown 可用的地址。
 * - embed：压缩后返回 data URI；
 * - 图床：按 SHA-256 命中缓存直接复用，否则上传，失败回退内嵌。
 */
export async function resolveImageUrl(file) {
  const settings = loadImageBedSettings()
  if (settings.type === 'embed') return compressImage(file)

  const hash = await sha256Hex(file)
  const cached = readCache()[hash]
  if (cached) {
    toast.success('图片已存在图床，直接复用链接')
    return cached
  }

  const loadingId = toast.loading('正在上传图片到图床…')
  try {
    const url =
      settings.type === 'smms'
        ? await uploadToSmms(file, settings.smms)
        : await uploadToQiniu(file, settings.qiniu, hash)
    writeCache(hash, url)
    toast.success('图片已上传到图床', { id: loadingId })
    return url
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    toast.error(`图床上传失败：${message}。已改为内嵌图片`, { id: loadingId })
    return compressImage(file)
  }
}

// 兼容既有编辑器组件的调用名；实际行为与 resolveImageUrl 完全一致。
export const uploadImage = resolveImageUrl

function createTestImage() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  context.fillStyle = '#0a0a0a'
  context.fillRect(0, 0, 64, 64)
  context.fillStyle = '#fafafa'
  context.font = '28px serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('墨', 32, 34)
  return canvas
}

export async function testUpload(settings = loadImageBedSettings()) {
  const canvas = createTestImage()
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('生成测试图失败'))),
      'image/png'
    )
  })
  const file = new File([blob], 'sujian-test.png', { type: 'image/png' })
  const hash = await sha256Hex(file)
  if (settings.type === 'smms') return uploadToSmms(file, settings.smms)
  if (settings.type === 'qiniu') return uploadToQiniu(file, settings.qiniu, hash)
  throw new Error('当前为内嵌模式，无需测试')
}
