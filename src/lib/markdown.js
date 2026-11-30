import { Marked } from 'marked'

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/
const FENCE_RE = /^\s*(```|~~~)/
const DATA_URI_RE = /data:[\w./+-]+;base64,[A-Za-z0-9+/=]+/g
const CJK_RE = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g
const WORD_RE = /[A-Za-z0-9À-ɏ]+/g
const KATEX_FONT_SOURCE_RE =
  /src:url\(fonts\/(KaTeX_[^)]+\.woff2)\) format\("woff2"\),url\(fonts\/[^)]+\) format\("woff"\),url\(fonts\/[^)]+\) format\("truetype"\)/g

const TOUTIAO_EXPORT_CSS = `#wenyan { line-height: 1.75; font-size: 16px; }
#wenyan * { box-sizing: border-box; }
#wenyan h1, #wenyan h2, #wenyan h3, #wenyan h4, #wenyan h5, #wenyan h6, #wenyan p { margin: 1em 0px; }
#wenyan h1, #wenyan h2, #wenyan h3, #wenyan h4, #wenyan h5, #wenyan h6 { font-size: 17px; line-height: 30px; margin-top: 20px; margin-bottom: 12px; position: relative; }
#wenyan h1::before, #wenyan h2::before, #wenyan h3::before, #wenyan h4::before, #wenyan h5::before, #wenyan h6::before { content: ""; display: inline-block; vertical-align: 1px; width: 10px; height: 26px; margin-right: 6px; background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIyNiIgdmlld0JveD0iMCAwIDEwIDI2IiBmaWxsPSJub25lIj4KICA8cGF0aCBkPSJNOS41IDYuNTY2NTlMNC40OTk5NCAxOS40MzI2TDAgMTkuNDMyNkw1LjAwMDA2IDYuNTY2NTlMOS41IDYuNTY2NTlaIiBmaWxsPSIjRkY0MDNBIi8+Cjwvc3ZnPgo="); background-repeat: no-repeat; background-size: cover; background-position-y: 8px; }
#wenyan > ul, #wenyan > ol { padding-left: 1rem; }
#wenyan ul, #wenyan ol { margin-left: 1rem; font-size: 0.9rem; }
#wenyan ul { list-style-type: disc; }
#wenyan ul ul { list-style-type: circle; }
#wenyan ol { list-style-type: decimal; }
#wenyan img { max-width: 100%; height: auto; margin: 0px auto; display: block; }
#wenyan table { margin-left: auto; margin-right: auto; border-collapse: collapse; table-layout: fixed; overflow: auto; border-spacing: 0px; font-size: 1em; overflow-wrap: break-word; word-break: break-all; }
#wenyan table td, #wenyan table th { height: 40px; padding: 9px 12px; line-height: 22px; min-width: 88px; border: 1px solid rgb(216, 216, 216); vertical-align: top; }
#wenyan blockquote { margin: 0px 0px 20px; padding: 0px 16px; position: relative; color: rgb(153, 153, 153); text-align: justify; }
#wenyan blockquote::before { content: " "; left: 0px; position: absolute; width: 2px; height: 100%; background: rgb(242, 242, 242); }
#wenyan p code { color: rgb(30, 107, 184); }
#wenyan pre { border-radius: 3px; border: 1px solid rgb(232, 232, 232); line-height: 2; margin: 1em 0.5em; padding: 0.5em; font-size: 12px; }
#wenyan pre code { display: block; overflow-x: auto; margin: 0.5em; padding: 0px; }
#wenyan hr { width: 100%; height: 1px; background-color: rgb(232, 232, 232); border-width: medium; border-style: none; border-color: currentcolor; border-image: none; margin: 20px 0px; }
#wenyan a { overflow-wrap: break-word; color: rgb(0, 105, 194); }
#wenyan .footnote { color: rgb(0, 105, 194); }
#wenyan #footnotes p { display: flex; margin: 0px; font-size: 0.9em; }
#wenyan .footnote-num { display: inline; width: 10%; }
#wenyan .footnote-txt { display: inline; width: 90%; overflow-wrap: break-word; word-break: break-all; }`

const WECHAT_STYLES = Object.freeze({
  root: "max-width:100%;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Helvetica Neue','Microsoft YaHei',Arial,sans-serif;color:#27272a;background-color:#ffffff;font-size:15px;line-height:1.8;text-align:left;word-break:break-word;overflow-wrap:break-word;",
  h1: 'margin:26px 0 20px;padding:0 0 12px;font-size:21px;font-weight:700;line-height:1.5;color:#18181b;border-bottom:2px solid #d93829;text-align:left;letter-spacing:.4px;',
  h2: 'margin:30px 0 16px;font-size:18px;font-weight:700;line-height:1.5;color:#18181b;letter-spacing:.4px;word-break:break-word;overflow-wrap:break-word;padding:0 0 9px;text-align:left;border-bottom:1px solid #e5e5e5;',
  h2Badge: 'display:inline-block;margin-right:9px;padding:2px 8px;font-size:12px;font-weight:700;line-height:1.45;color:#ffffff;background-color:#d93829;border-radius:999px;vertical-align:1px;letter-spacing:.4px;',
  h3: 'margin:22px 0 10px;padding-left:10px;font-size:16px;font-weight:700;line-height:1.5;color:#18181b;border-left:3px solid #d93829;text-align:left;letter-spacing:.3px;',
  h4: 'margin:18px 0 8px;font-size:15px;font-weight:700;line-height:1.55;color:#18181b;text-align:left;letter-spacing:.3px;',
  paragraph: 'margin:0 0 16px;font-size:15px;line-height:1.85;color:#27272a;text-align:justify;letter-spacing:.4px;word-break:break-word;overflow-wrap:break-word;',
  paragraphCompact: 'margin:0;font-size:14px;line-height:1.8;color:#27272a;text-align:left;letter-spacing:.3px;',
  blockquote: 'margin:20px 0;padding:14px 17px;background-color:#f7f7f7;border:1px solid #e5e5e5;border-left:4px solid #d93829;border-radius:8px;color:#27272a;font-size:14px;line-height:1.8;text-align:left;',
  list: 'margin:0 0 16px;padding-left:22px;color:#27272a;text-align:left;',
  listItem: 'margin:6px 0;font-size:15px;line-height:1.8;color:#27272a;text-align:left;letter-spacing:.3px;',
  taskList: 'margin:0 0 16px;padding-left:4px;color:#27272a;text-align:left;list-style:none;',
  taskItem: 'margin:6px 0;font-size:15px;line-height:1.8;color:#27272a;text-align:left;letter-spacing:.3px;list-style:none;',
  taskChecked: 'color:#d93829;margin-right:6px;',
  taskUnchecked: 'color:#94a3b8;margin-right:6px;',
  strong: 'font-weight:700;color:#b91c1c;',
  emphasis: 'font-style:italic;color:#27272a;',
  deletion: 'text-decoration:line-through;color:#71717a;',
  inlineCode: 'font-size:13.5px;line-height:1.6;color:#b91c1c;background-color:#f7f7f7;border:1px solid #e5e5e5;padding:2px 6px;margin:0 2px;border-radius:5px;word-break:break-word;',
  hr: 'margin:28px 0;border:none;border-top:1px solid #e5e5e5;',
  image: 'display:block;max-width:100%;height:auto;margin:14px auto;border-radius:8px;',
  tableWrap: 'margin:20px 0;width:100%;overflow-x:auto;text-align:left;',
  table: 'width:100%;table-layout:fixed;border-collapse:collapse;font-size:13.5px;line-height:1.65;text-align:left;border-top:2px solid #18181b;border-bottom:1px solid #e5e5e5;',
  th: 'padding:10px 12px;background-color:#f7f7f7;color:#18181b;font-weight:700;text-align:left;border:1px solid #e5e5e5;word-break:break-word;',
  td: 'padding:9px 12px;border:1px solid #e5e5e5;color:#27272a;text-align:left;vertical-align:top;word-break:break-word;',
  codePanel: 'margin:18px 0;width:100%;box-sizing:border-box;background-color:#18181b;border-radius:9px;overflow-x:auto;border:1px solid #18181b;text-align:left;',
  codeBar: 'display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background-color:rgba(255,255,255,.06);border-bottom:1px solid #3f3f46;font-size:12px;line-height:1.5;color:#d4d4d8;text-align:left;',
  codeDots: 'display:inline-flex;align-items:center;gap:6px;',
  codeDotRed: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#ff5f57;',
  codeDotYellow: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#febc2e;',
  codeDotGreen: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#28c840;',
  codeLang: 'font-size:11px;letter-spacing:1px;text-transform:uppercase;',
  codeContent: 'display:block;margin:0;padding:14px 16px;overflow-x:auto;font-size:13px;line-height:1.65;color:#e4e4e7;text-align:left;white-space:pre-wrap;word-break:break-word;overflow-wrap:break-word;',
  linkSup: 'font-size:12px;line-height:1.4;color:#d93829;font-weight:700;margin-left:2px;',
  footnoteWrap: 'margin-top:32px;padding-top:16px;border-top:1px solid #e5e5e5;text-align:left;',
  footnoteTitle: 'margin:0 0 10px;font-size:14px;font-weight:700;line-height:1.5;color:#18181b;text-align:left;',
  footnoteLine: 'margin:4px 0;font-size:12.5px;line-height:1.65;color:#71717a;text-align:left;word-break:break-word;',
  footnoteLink: 'color:#d93829;text-decoration:none;border-bottom:1px solid #e5e5e5;font-weight:500;word-break:break-word;'
})

let embeddedKatexCssPromise = null
let exportMarkdownParserPromise = null
let highlightJsPromise = null

function renderMath(katex, text, displayMode) {
  return katex.renderToString(text.trim(), {
    throwOnError: false,
    displayMode,
    output: 'htmlAndMathml'
  })
}

function createExportMarkdownParser(katex) {
  return new Marked({
    extensions: [
      {
        name: 'blockMath',
        level: 'block',
        start(source) {
          const index = source.indexOf('$$')
          return index < 0 ? undefined : index
        },
        tokenizer(source) {
          let match = /^\$\$[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*\$\$[ \t]*(?:\r?\n|$)/.exec(source)
          if (!match) {
            match = /^\$\$[ \t]*([^$\r\n]+?)[ \t]*\$\$[ \t]*(?:\r?\n|$)/.exec(source)
          }
          if (!match) return undefined
          return { type: 'blockMath', raw: match[0], text: match[1].trim() }
        },
        renderer(token) {
          return `${renderMath(katex, token.text, true)}\n`
        }
      },
      {
        name: 'inlineMath',
        level: 'inline',
        start(source) {
          const index = source.indexOf('$')
          return index < 0 ? undefined : index
        },
        tokenizer(source) {
          const match = /^\$(?![\s\d$])((?:\\.|[^$\\\r\n])+?)\$(?!\d)/.exec(source)
          if (!match) return undefined
          return { type: 'inlineMath', raw: match[0], text: match[1].trim() }
        },
        renderer(token) {
          return renderMath(katex, token.text, false)
        }
      }
    ],
    renderer: {
      code(code, infostring) {
        const language = (infostring || '').match(/^\S*/)?.[0]?.toLowerCase()
        if (language !== 'latex') return false
        return `${renderMath(katex, code, true)}\n`
      }
    }
  })
}

function getExportMarkdownParser() {
  if (!exportMarkdownParserPromise) {
    exportMarkdownParserPromise = import('katex').then(({ default: katex }) => {
      return createExportMarkdownParser(katex)
    })
  }
  return exportMarkdownParserPromise
}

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
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function blobToFontDataUri(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('读取 KaTeX 字体失败。'))
    reader.readAsDataURL(blob)
  })
}

async function fetchKatexFont(filename) {
  const baseUrl = new URL(import.meta.env.BASE_URL, document.baseURI)
  const fontUrl = new URL(`fonts/katex/${filename}`, baseUrl)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15_000)

  try {
    const response = await fetch(fontUrl, {
      credentials: 'same-origin',
      signal: controller.signal
    })
    if (!response.ok) throw new Error('载入 KaTeX 字体失败。')
    const font = await response.blob()
    return blobToFontDataUri(new Blob([font], { type: 'font/woff2' }))
  } catch {
    throw new Error('无法载入导出所需的 KaTeX 字体，请稍后重试。')
  } finally {
    clearTimeout(timeout)
  }
}

async function buildEmbeddedKatexCss() {
  const { default: katexCss } = await import('katex/dist/katex.min.css?raw')
  const fontFiles = [...katexCss.matchAll(KATEX_FONT_SOURCE_RE)].map((match) => match[1])
  const fontEntries = await Promise.all(
    [...new Set(fontFiles)].map(async (filename) => [filename, await fetchKatexFont(filename)])
  )
  const fontDataUris = new Map(fontEntries)
  const embeddedCss = katexCss.replace(KATEX_FONT_SOURCE_RE, (_, filename) => {
    return `src:url("${fontDataUris.get(filename)}") format("woff2")`
  })

  if (!fontFiles.length || embeddedCss.includes('url(fonts/')) {
    throw new Error('无法内嵌导出所需的 KaTeX 样式，请稍后重试。')
  }
  return embeddedCss
}

async function getEmbeddedKatexCss() {
  if (!embeddedKatexCssPromise) embeddedKatexCssPromise = buildEmbeddedKatexCss()
  try {
    return await embeddedKatexCssPromise
  } catch (error) {
    embeddedKatexCssPromise = null
    throw error
  }
}

async function renderExportBody(markdown) {
  const markdownParser = await getExportMarkdownParser()
  return markdownParser.parse(markdown)
}

function setInlineStyle(element, style) {
  element.setAttribute('style', style)
}

function getCodeLanguage(codeElement) {
  const className = codeElement?.className || ''
  const match = /language-([\w+-]+)/i.exec(className)
  return (match?.[1] || '').toLowerCase()
}

function normalizeCodeText(text) {
  return text.replace(/\s+$/, '')
}

function formatIndex(index) {
  return String(index).padStart(2, '0')
}

function resolveCellAlign(cell) {
  const align = (cell.getAttribute('align') || '').toLowerCase()
  if (align === 'center' || align === 'right') return align
  return 'left'
}

function getHighlightJs() {
  if (!highlightJsPromise) {
    highlightJsPromise = import('highlight.js').then(({ default: hljs }) => hljs)
  }
  return highlightJsPromise
}

function getWechatCodeTokenStyle(className = '') {
  const classes = className.split(/\s+/).filter(Boolean)
  if (!classes.length) return ''

  if (classes.some((name) => name.includes('comment'))) return 'color:#a1a1aa;'
  if (classes.some((name) => name.includes('string') || name.includes('char'))) return 'color:#86efac;'
  if (classes.some((name) => name.includes('number') || name.includes('literal'))) return 'color:#fbbf24;'
  if (classes.some((name) => name.includes('keyword') || name.includes('operator'))) return 'color:#f87171;'
  if (classes.some((name) => name.includes('title') || name.includes('function'))) return 'color:#60a5fa;'
  if (classes.some((name) => name.includes('built_in') || name.includes('class'))) return 'color:#67e8f9;'
  if (classes.some((name) => name.includes('attr') || name.includes('property'))) return 'color:#f472b6;'
  if (classes.some((name) => name.includes('variable') || name.includes('params'))) return 'color:#f8fafc;'
  if (classes.some((name) => name.includes('type'))) return 'color:#c4b5fd;'
  if (classes.some((name) => name.includes('punctuation') || name.includes('symbol'))) return 'color:#d4d4d8;'

  return ''
}

function inlineWechatCodeTokens(highlighted, doc) {
  const holder = doc.createElement('div')
  holder.innerHTML = highlighted

  holder.querySelectorAll('*').forEach((element) => {
    const style = getWechatCodeTokenStyle(element.className)
    if (style) element.setAttribute('style', style)
    element.removeAttribute('class')
  })

  return holder.innerHTML
}

async function highlightCodeForWechat(codeText, language, doc) {
  const hljs = await getHighlightJs()
  const normalized = normalizeCodeText(codeText)

  if (!normalized.trim()) return ''

  try {
    if (language && hljs.getLanguage(language)) {
      const highlighted = hljs.highlight(normalized, {
        language,
        ignoreIllegals: true
      }).value
      return inlineWechatCodeTokens(highlighted, doc)
    }

    const highlighted = hljs.highlightAuto(normalized).value
    return inlineWechatCodeTokens(highlighted, doc)
  } catch {
    return escapeHtml(normalized)
  }
}

function getWechatAlertConfig(type) {
  const token = String(type || '').trim().toUpperCase()
  const mapping = {
    NOTE: {
      title: '📝 说明',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#eff6ff;border:1px solid #bfdbfe;border-left:4px solid #2563eb;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#1d4ed8;'
    },
    TIP: {
      title: '💡 排版小贴士',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#ecfdf5;border:1px solid #a7f3d0;border-left:4px solid #047857;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#047857;'
    },
    IMPORTANT: {
      title: '❗ 重要',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#f5f3ff;border:1px solid #ddd6fe;border-left:4px solid #6d28d9;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#6d28d9;'
    },
    WARNING: {
      title: '⚠️ 注意',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#fffbeb;border:1px solid #fde68a;border-left:4px solid #b45309;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#b45309;'
    },
    CAUTION: {
      title: '🚫 警告',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#fef2f2;border:1px solid #fecaca;border-left:4px solid #b91c1c;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#b91c1c;'
    }
  }

  return mapping[token] || null
}

function transformWechatAlerts(root, doc) {
  const alertPattern = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*([^\r\n]*)(?:\r?\n)?/i
  const quotes = [...root.querySelectorAll('blockquote')]

  quotes.forEach((quote) => {
    const firstParagraph = quote.querySelector('p')
    if (!firstParagraph) return

    const firstText = firstParagraph.textContent || ''
    const matched = alertPattern.exec(firstText.trimStart())
    if (!matched) return

    const config = getWechatAlertConfig(matched[1])
    if (!config) return

    const section = doc.createElement('section')
    setInlineStyle(section, config.panel)

    const title = doc.createElement('p')
    setInlineStyle(title, config.heading)
    title.textContent = matched[2] || config.title
    section.appendChild(title)

    firstParagraph.textContent = firstText.trimStart().replace(alertPattern, '').trim()

    const contentParagraph = firstParagraph.textContent?.trim() ? firstParagraph : null
    if (contentParagraph) {
      setInlineStyle(contentParagraph, WECHAT_STYLES.paragraphCompact)
      section.appendChild(contentParagraph)
    }

    const remaining = [...quote.children]
    remaining.forEach((child) => {
      if (child === firstParagraph) return
      if (child.tagName === 'P') {
        setInlineStyle(child, WECHAT_STYLES.paragraphCompact)
      }
      if (child.tagName === 'UL' || child.tagName === 'OL') {
        setInlineStyle(child, WECHAT_STYLES.list)
      }
      section.appendChild(child)
    })

    quote.replaceWith(section)
  })
}

async function highlightToutiaoCodeBlocks(root) {
  const hljs = await getHighlightJs()
  const blocks = [...root.querySelectorAll('pre > code')]

  blocks.forEach((code) => {
    const language = getCodeLanguage(code)
    const source = normalizeCodeText(code.textContent || '')

    if (!source.trim()) {
      code.classList.add('hljs')
      return
    }

    try {
      if (language && hljs.getLanguage(language)) {
        code.innerHTML = hljs.highlight(source, {
          language,
          ignoreIllegals: true
        }).value
      } else {
        code.innerHTML = hljs.highlightAuto(source).value
      }
    } catch {
      code.textContent = source
    }

    code.classList.add('hljs')
    if (language) code.classList.add(`language-${language}`)
  })
}

async function transformWechatCodeBlocks(root, doc) {
  const blocks = [...root.querySelectorAll('pre')]
  for (const pre of blocks) {
    const code = pre.querySelector('code') || pre
    const language = getCodeLanguage(code)

    const panel = doc.createElement('section')
    panel.dataset.moxieWechatCode = '1'
    setInlineStyle(panel, WECHAT_STYLES.codePanel)

    const titleBar = doc.createElement('section')
    setInlineStyle(titleBar, WECHAT_STYLES.codeBar)

    const dots = doc.createElement('span')
    setInlineStyle(dots, WECHAT_STYLES.codeDots)

    const dotRed = doc.createElement('span')
    setInlineStyle(dotRed, WECHAT_STYLES.codeDotRed)
    const dotYellow = doc.createElement('span')
    setInlineStyle(dotYellow, WECHAT_STYLES.codeDotYellow)
    const dotGreen = doc.createElement('span')
    setInlineStyle(dotGreen, WECHAT_STYLES.codeDotGreen)
    dots.append(dotRed, dotYellow, dotGreen)

    const lang = doc.createElement('span')
    setInlineStyle(lang, WECHAT_STYLES.codeLang)
    lang.textContent = language || 'text'

    titleBar.append(dots, lang)

    const body = doc.createElement('code')
    body.dataset.moxieWechatCodeBody = '1'
    setInlineStyle(body, WECHAT_STYLES.codeContent)
    body.innerHTML = await highlightCodeForWechat(code.textContent || '', language, doc)

    panel.append(titleBar, body)
    pre.replaceWith(panel)
  }
}

function transformWechatTables(root, doc) {
  const tables = [...root.querySelectorAll('table')]
  tables.forEach((table) => {
    const wrapper = doc.createElement('section')
    setInlineStyle(wrapper, WECHAT_STYLES.tableWrap)
    table.parentNode?.insertBefore(wrapper, table)
    wrapper.appendChild(table)

    setInlineStyle(table, WECHAT_STYLES.table)
    table.querySelectorAll('th').forEach((th) => {
      setInlineStyle(th, `${WECHAT_STYLES.th}text-align:${resolveCellAlign(th)};`)
    })

    table.querySelectorAll('td').forEach((td) => {
      setInlineStyle(td, `${WECHAT_STYLES.td}text-align:${resolveCellAlign(td)};`)
    })

    table.querySelectorAll('tbody tr').forEach((row, index) => {
      if (index % 2 === 1) row.setAttribute('style', 'background-color:#f7f7f7;')
    })
  })
}

function transformWechatTaskLists(root, doc) {
  const taskItems = [...root.querySelectorAll('li')].filter((li) => li.querySelector('input[type="checkbox"]'))
  taskItems.forEach((li) => {
    const list = li.closest('ul,ol')
    if (list) setInlineStyle(list, WECHAT_STYLES.taskList)

    const checkbox = li.querySelector('input[type="checkbox"]')
    const checked = checkbox?.hasAttribute('checked') || checkbox?.checked
    checkbox?.remove()

    const marker = doc.createElement('span')
    setInlineStyle(marker, checked ? WECHAT_STYLES.taskChecked : WECHAT_STYLES.taskUnchecked)
    marker.textContent = checked ? '☑' : '☐'

    li.prepend(marker)
    setInlineStyle(li, WECHAT_STYLES.taskItem)
  })
}

function collectWechatFootnotes(root, doc) {
  const indexByHref = new Map()
  const footnotes = []

  root.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href')?.trim() || ''
    if (!href) return

    if (!/^https?:\/\//i.test(href)) {
      setInlineStyle(link, WECHAT_STYLES.footnoteLink)
      return
    }

    if (!indexByHref.has(href)) {
      const index = indexByHref.size + 1
      indexByHref.set(href, index)
      footnotes.push({
        index,
        title: (link.textContent || '').trim() || href,
        href
      })
    }

    const index = indexByHref.get(href)
    const holder = doc.createElement('span')
    holder.textContent = (link.textContent || '').trim() || href

    const sup = doc.createElement('sup')
    setInlineStyle(sup, WECHAT_STYLES.linkSup)
    sup.textContent = `[${index}]`
    holder.appendChild(sup)
    link.replaceWith(holder)
  })

  return footnotes
}

function appendWechatFootnotes(root, doc, footnotes) {
  if (!footnotes.length) return

  const wrap = doc.createElement('section')
  setInlineStyle(wrap, WECHAT_STYLES.footnoteWrap)

  const title = doc.createElement('h4')
  setInlineStyle(title, WECHAT_STYLES.footnoteTitle)
  title.textContent = '参考资料与相关链接'
  wrap.appendChild(title)

  footnotes.forEach((item) => {
    const line = doc.createElement('p')
    setInlineStyle(line, WECHAT_STYLES.footnoteLine)

    const prefix = doc.createTextNode(`[${item.index}] ${item.title}：`)
    const link = doc.createElement('a')
    link.href = item.href
    setInlineStyle(link, WECHAT_STYLES.footnoteLink)
    link.textContent = item.href

    line.append(prefix, link)
    wrap.appendChild(line)
  })

  root.appendChild(wrap)
}

async function buildWechatSection(html) {
  const parser = new DOMParser()
  const documentNode = parser.parseFromString(`<section data-moxie-root="1">${html}</section>`, 'text/html')
  const root = documentNode.body.firstElementChild
  if (!root) return ''

  setInlineStyle(root, WECHAT_STYLES.root)

  transformWechatAlerts(root, documentNode)

  await transformWechatCodeBlocks(root, documentNode)
  transformWechatTables(root, documentNode)
  transformWechatTaskLists(root, documentNode)

  root.querySelectorAll('h1').forEach((heading) => setInlineStyle(heading, WECHAT_STYLES.h1))

  let h2Index = 0
  root.querySelectorAll('h2').forEach((heading) => {
    h2Index += 1
    setInlineStyle(heading, WECHAT_STYLES.h2)
    heading.id = `section-${h2Index}`
    const badge = documentNode.createElement('span')
    setInlineStyle(badge, WECHAT_STYLES.h2Badge)
    badge.textContent = formatIndex(h2Index)
    heading.prepend(badge)
  })

  root.querySelectorAll('h3').forEach((heading) => setInlineStyle(heading, WECHAT_STYLES.h3))
  root.querySelectorAll('h4').forEach((heading) => setInlineStyle(heading, WECHAT_STYLES.h4))

  root.querySelectorAll('p').forEach((paragraph) => setInlineStyle(paragraph, WECHAT_STYLES.paragraph))

  root.querySelectorAll('blockquote').forEach((blockquote) => {
    setInlineStyle(blockquote, WECHAT_STYLES.blockquote)
    const paragraphs = [...blockquote.querySelectorAll('p')]
    paragraphs.forEach((paragraph, index) => {
      const isLast = index === paragraphs.length - 1
      setInlineStyle(paragraph, `${WECHAT_STYLES.paragraphCompact}${isLast ? '' : 'margin:0 0 8px;'}`)
    })
    blockquote.querySelectorAll('ul,ol').forEach((list) => setInlineStyle(list, WECHAT_STYLES.list))
    blockquote.querySelectorAll('li').forEach((item) => setInlineStyle(item, WECHAT_STYLES.listItem))
  })

  root.querySelectorAll('ul,ol').forEach((list) => {
    if (list.getAttribute('style')) return
    setInlineStyle(list, WECHAT_STYLES.list)
  })
  root.querySelectorAll('li').forEach((item) => {
    if (item.getAttribute('style')) return
    setInlineStyle(item, WECHAT_STYLES.listItem)
  })

  root.querySelectorAll('strong').forEach((node) => setInlineStyle(node, WECHAT_STYLES.strong))
  root.querySelectorAll('em').forEach((node) => setInlineStyle(node, WECHAT_STYLES.emphasis))
  root.querySelectorAll('del').forEach((node) => setInlineStyle(node, WECHAT_STYLES.deletion))

  root.querySelectorAll('code').forEach((node) => {
    if (node.dataset.moxieWechatCodeBody === '1') return
    setInlineStyle(node, WECHAT_STYLES.inlineCode)
  })

  root.querySelectorAll('img').forEach((image) => setInlineStyle(image, WECHAT_STYLES.image))
  root.querySelectorAll('hr').forEach((line) => setInlineStyle(line, WECHAT_STYLES.hr))

  const footnotes = collectWechatFootnotes(root, documentNode)
  appendWechatFootnotes(root, documentNode, footnotes)

  return root.outerHTML
}

export async function buildExportHtml(title, markdown) {
  const [body, embeddedKatexCss] = await Promise.all([
    renderExportBody(markdown),
    getEmbeddedKatexCss()
  ])
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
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
<style>${embeddedKatexCss}</style>
</head>
<body><main>
${body}
</main></body>
</html>
`
}

export async function buildToutiaoExportHtml(title, markdown) {
  const [body, embeddedKatexCss] = await Promise.all([
    renderExportBody(markdown),
    getEmbeddedKatexCss()
  ])

  const parser = new DOMParser()
  const toutiaoDoc = parser.parseFromString(`<section id="wenyan">${body}</section>`, 'text/html')
  const section = toutiaoDoc.querySelector('#wenyan')
  if (section) await highlightToutiaoCodeBlocks(section)
  const article = section?.innerHTML || body

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)} · 今日头条</title>
<style>
  :root { color-scheme: light; }
  body {
    margin: 0;
    background: #fafafa;
    color: #1f2937;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  }
  main {
    max-width: 860px;
    margin: 0 auto;
    padding: 40px 24px 22vh;
  }
  #wenyan {
    background: #fff;
    padding: 32px 28px;
    border-radius: 8px;
  }
  ${TOUTIAO_EXPORT_CSS}
  pre { background: rgb(255, 255, 255); }
  pre code.hljs { display: block; overflow-x: auto; padding: 1em; }
  code.hljs { padding: 3px 5px; }
  .hljs-comment, .hljs-quote { color: #6a737d; }
  .hljs-keyword, .hljs-selector-tag, .hljs-subst { color: #d73a49; }
  .hljs-string, .hljs-doctag, .hljs-regexp { color: #032f62; }
  .hljs-number, .hljs-literal, .hljs-variable, .hljs-template-variable, .hljs-attr { color: #005cc5; }
  .hljs-title, .hljs-section, .hljs-name { color: #6f42c1; }
</style>
<style>${embeddedKatexCss}</style>
</head>
<body>
<main>
  <section id="wenyan">
${article}
  </section>
</main>
</body>
</html>
`
}

export async function buildWechatExportHtml(title, markdown) {
  const [body, embeddedKatexCss] = await Promise.all([
    renderExportBody(markdown),
    getEmbeddedKatexCss()
  ])
  const section = await buildWechatSection(body)

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)} · 微信公众号</title>
<style>
  :root { color-scheme: light; }
  body {
    margin: 0;
    background: #f5f5f5;
    padding: 28px 16px;
  }
  main {
    width: min(860px, 100%);
    margin: 0 auto;
    background: #fff;
    border-radius: 10px;
    box-shadow: 0 8px 30px rgba(15, 23, 42, 0.08);
    padding: 20px;
  }
</style>
<style>${embeddedKatexCss}</style>
</head>
<body>
<main>
${section}
</main>
</body>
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
  frame.onload = async () => {
    await frame.contentDocument?.fonts?.ready
    frame.contentWindow?.focus()
    frame.contentWindow?.print()
    setTimeout(() => frame.remove(), 60_000)
    onReady?.()
  }
  document.body.appendChild(frame)
}
