import { marked } from 'marked'

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/
const FENCE_RE = /^\s*(```|~~~)/
const DATA_URI_RE = /data:[\w./+-]+;base64,[A-Za-z0-9+/=]+/g
const CJK_RE = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g
const WORD_RE = /[A-Za-z0-9À-ɏ]+/g

export function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export function titleFromMarkdown(markdown) {
  const match = /^#\s+(.+)$/m.exec(markdown)
  return match?.[1]?.trim() || '未命名文档'
}

export function extractOutline(markdown) {
  const headings = []
  let inFence = false
  const lines = markdown.split('\n')
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (FENCE_RE.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const match = HEADING_RE.exec(line)
    if (match) {
      headings.push({ level: match[1].length, text: match[2].trim(), line: index })
    }
  }
  return headings
}

export function computeStats(markdown) {
  const text = markdown.replace(DATA_URI_RE, ' ')
  const cjk = (text.match(CJK_RE) ?? []).length
  const words = (text.replace(CJK_RE, ' ').match(WORD_RE) ?? []).length
  const total = cjk + words
  const lines = text.length ? text.split('\n').length : 0
  const readMinutes = total === 0 ? 0 : Math.max(1, Math.round(total / 400))
  return { words: total, lines, readMinutes }
}

export function relativeTime(timestamp) {
  const diff = Date.now() - timestamp
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`
  const date = new Date(timestamp)
  const now = new Date()
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

export function escapeHtml(value) {
  return String(value).replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function buildExportHtml(title, markdown) {
  const body = marked.parse(markdown)
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title.replace(/</g, '&lt;')}</title>
<style>
  :root { color-scheme: light; }
  body {
    margin: 0; background: #fafafa; color: #0a0a0a;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
    font-size: 16px; line-height: 1.8;
  }
  main { max-width: 720px; margin: 0 auto; padding: 64px 24px 25vh; }
  h1, h2, h3, h4, h5, h6 {
    font-family: Georgia, 'Times New Roman', 'Noto Serif SC', 'Songti SC', 'SimSun', serif;
    letter-spacing: -0.015em; line-height: 1.35; margin: 1.6em 0 0.6em;
  }
  h1 { font-size: 2em; padding-bottom: .3em; border-bottom: 1px solid #e5e5e5; }
  h2 { font-size: 1.5em; } h3 { font-size: 1.25em; }
  a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
  code { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: .875em; background: #efefef; padding: .15em .4em; border-radius: 4px; }
  pre { background: #0f0f0f; color: #ededed; padding: 16px 20px; border-radius: 8px; overflow-x: auto; }
  pre code { background: none; padding: 0; color: inherit; }
  blockquote { margin: 1em 0; padding: 0 1em; border-left: 3px solid #e5e5e5; color: #555; }
  table { border-collapse: collapse; width: 100%; margin: 1em 0; }
  th, td { border: 1px solid #e5e5e5; padding: 8px 12px; text-align: left; }
  th { background: #f0f0f0; }
  img { max-width: 100%; }
  hr { border: none; border-top: 1px solid #e5e5e5; margin: 2em 0; }
  li::marker { color: #999; }
  /* 打印 / 导出 PDF */
  @page { margin: 2.2cm 2cm; }
  @media print {
    body { background: #fff; }
    main { padding: 0; max-width: none; }
    h1, h2, h3 { break-after: avoid; }
    pre, blockquote, table, img { break-inside: avoid; }
    pre { white-space: pre-wrap; word-break: break-all; }
    tr { break-inside: avoid; }
  }
</style>
</head>
<body><main>
${body}
</main></body>
</html>
`
}

export function downloadBlob(filename, content, mime = 'text/markdown') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function printHtml(html, onReady) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
  frame.srcdoc = html
  frame.onload = () => {
    frame.contentWindow?.focus()
    frame.contentWindow?.print()
    setTimeout(() => frame.remove(), 60_000)
    onReady?.()
  }
  document.body.appendChild(frame)
}
