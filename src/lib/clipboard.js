/**
 * 剪贴板富文本与图片复制工具。
 * 用于「一键复制到微信公众号」「一键复制到今日头条」以及「分享长图卡片复制到剪贴板」。
 * 优先使用现代 Async Clipboard API（text/html + text/plain），在受限环境下自动降级到 execCommand。
 */

function stripHtmlToPlainText(html) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  return (doc.body?.textContent || '').trim()
}

function legacyCopyRichHtml(html) {
  const container = document.createElement('div')
  container.setAttribute('contenteditable', 'true')
  container.style.cssText =
    'position:fixed;left:-99999px;top:0;width:720px;opacity:0;pointer-events:none;user-select:text;'
  container.innerHTML = html
  document.body.appendChild(container)

  const selection = window.getSelection()
  const range = document.createRange()
  range.selectNodeContents(container)
  selection?.removeAllRanges()
  selection?.addRange(range)

  let ok = false
  try {
    ok = document.execCommand('copy')
  } finally {
    selection?.removeAllRanges()
    container.remove()
  }
  return ok
}

/**
 * 复制富文本 HTML 到系统剪贴板，可直接粘贴进微信公众号后台、今日头条、知乎或富文本编辑器。
 */
export async function copyRichHtmlToClipboard(html, plainText) {
  const fallbackPlain = plainText || stripHtmlToPlainText(html)

  if (typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    try {
      const item = new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([fallbackPlain], { type: 'text/plain' })
      })
      await navigator.clipboard.write([item])
      return true
    } catch {
      // 某些浏览器/非 HTTPS 场景会拒绝 ClipboardItem，降级为选区复制。
    }
  }

  if (legacyCopyRichHtml(html)) {
    return true
  }

  throw new Error('当前浏览器限制了富文本剪贴板写入，请尝试导出 HTML 后再复制。')
}

/**
 * 复制纯文本到剪贴板。
 */
export async function copyPlainTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // 降级处理
    }
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.cssText = 'position:fixed;left:-99999px;top:0;opacity:0;'
  document.body.appendChild(textarea)
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } finally {
    textarea.remove()
  }
  if (!ok) throw new Error('复制失败，请手动选中复制。')
  return true
}

/**
 * 复制 PNG Blob 到系统剪贴板。
 */
export async function copyImageBlobToClipboard(blob) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    const item = new ClipboardItem({ [blob.type || 'image/png']: blob })
    await navigator.clipboard.write([item])
    return true
  }
  throw new Error('当前浏览器不支持直接复制图片，请点击「下载 PNG」。')
}
