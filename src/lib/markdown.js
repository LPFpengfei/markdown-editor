import { Marked } from 'marked'
import {
  DEFAULT_TOUTIAO_EXPORT_STYLE_ID,
  DEFAULT_WECHAT_CODE_THEME_ID,
  DEFAULT_WECHAT_EXPORT_STYLE_ID,
  TOUTIAO_CODE_THEME_OPTIONS,
  TOUTIAO_EXPORT_STYLE_OPTIONS,
  WECHAT_EXPORT_CODE_THEME_OPTIONS,
  WECHAT_EXPORT_STYLE_OPTIONS,
  normalizeToutiaoExportOptions,
  normalizeWechatExportOptions,
  resolveExportFontStack,
  resolveToutiaoCodeThemePreset,
  resolveToutiaoParagraphSpacing,
  resolveToutiaoPreviewTheme,
  resolveToutiaoStylePreset,
  resolveWechatCodeThemePreset,
  resolveWechatLayoutPreset,
  resolveWechatPreviewTheme,
  withAlpha
} from './platformStyles.js'

export {
  DEFAULT_TOUTIAO_EXPORT_STYLE_ID,
  DEFAULT_WECHAT_EXPORT_STYLE_ID,
  DEFAULT_WECHAT_CODE_THEME_ID,
  TOUTIAO_EXPORT_STYLE_OPTIONS,
  WECHAT_EXPORT_STYLE_OPTIONS,
  WECHAT_EXPORT_CODE_THEME_OPTIONS,
  TOUTIAO_CODE_THEME_OPTIONS,
  resolveToutiaoPreviewTheme,
  resolveWechatPreviewTheme
}

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/
const FENCE_RE = /^\s*(```|~~~)/
const DATA_URI_RE = /data:[\w./+-]+;base64,[A-Za-z0-9+/=]+/g
const CJK_RE = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g
const WORD_RE = /[A-Za-z0-9À-ɏ]+/g
const KATEX_FONT_SOURCE_RE =
  /src:url\(fonts\/(KaTeX_[^)]+\.woff2)\) format\("woff2"\),url\(fonts\/[^)]+\) format\("woff"\),url\(fonts\/[^)]+\) format\("truetype"\)/g

const TOUTIAO_EXPORT_CSS = `#wenyan { line-height: 1.78; font-size: 16px; color: var(--tt-text, #22262e); letter-spacing: 0.25px; }
#wenyan * { box-sizing: border-box; }
#wenyan p { margin: 0 0 1em; }
#wenyan h1 { color: var(--tt-heading, #111827); font-size: 24px; font-weight: 700; line-height: 1.4; margin: 0.4em 0 0.9em; padding-bottom: 12px; border-bottom: 1px solid var(--tt-divider, #eceef2); position: relative; }
#wenyan h2 { color: var(--tt-heading, #111827); font-size: 19px; font-weight: 700; line-height: 1.5; margin: 1.65em 0 0.8em; position: relative; display: flex; align-items: center; }
#wenyan h2::before { content: ""; display: inline-block; flex: none; width: 4px; height: 18px; margin-right: 10px; border-radius: 999px; background: var(--tt-accent, #ff403a); }
#wenyan h3 { color: var(--tt-heading, #111827); font-size: 17px; font-weight: 600; line-height: 1.5; margin: 1.35em 0 0.65em; padding-left: 10px; border-left: 3px solid var(--tt-accent-soft, rgba(255, 64, 58, 0.28)); }
#wenyan h4, #wenyan h5, #wenyan h6 { color: var(--tt-heading, #111827); font-size: 15.5px; font-weight: 600; line-height: 1.55; margin: 1.15em 0 0.55em; }
#wenyan strong { color: var(--tt-heading, #111827); font-weight: 700; }
#wenyan > ul, #wenyan > ol { padding-left: 1.25rem; }
#wenyan ul, #wenyan ol { margin: 0 0 1em; padding-left: 1.25rem; font-size: 0.96em; }
#wenyan li { margin: 0.35em 0; }
#wenyan ul { list-style-type: disc; }
#wenyan ul ul { list-style-type: circle; }
#wenyan ol { list-style-type: decimal; }
#wenyan img { max-width: 100%; height: auto; margin: 16px auto; display: block; border-radius: 8px; }
#wenyan table { width: 100%; margin: 18px auto; border-collapse: collapse; table-layout: fixed; overflow: auto; border-spacing: 0; font-size: 0.92em; overflow-wrap: break-word; }
#wenyan table th { background: var(--tt-table-head-bg, #f7f8fa); color: var(--tt-heading, #111827); font-weight: 600; }
#wenyan table td, #wenyan table th { padding: 10px 12px; line-height: 1.6; border: 1px solid var(--tt-table-border, #e2e6ec); vertical-align: top; text-align: left; }
#wenyan blockquote { margin: 18px 0; padding: 12px 16px; position: relative; color: var(--tt-quote-text, #555e6d); background: var(--tt-quote-bg, #f8f9fb); border-left: 3px solid var(--tt-quote-bar, #ff403a); border-radius: 0 8px 8px 0; text-align: left; }
#wenyan blockquote p:last-child { margin-bottom: 0; }
#wenyan p code, #wenyan li code { color: var(--tt-inline-code, #c92a2a); background: var(--tt-inline-code-bg, #fff5f5); padding: 2px 6px; border-radius: 4px; font-size: 0.88em; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
#wenyan pre { border-radius: 8px; border: 1px solid var(--tt-code-border, #e5e7eb); background: var(--tt-code-bg, #f8f9fb); line-height: 1.75; margin: 16px 0; padding: 12px 14px; font-size: 13px; overflow-x: auto; }
#wenyan pre code { display: block; overflow-x: auto; margin: 0; padding: 0; background: transparent; color: inherit; }
#wenyan hr { width: 100%; height: 1px; background-color: var(--tt-divider, #eceef2); border: 0; margin: 24px 0; }
#wenyan a { overflow-wrap: break-word; color: var(--tt-link, #0069c2); text-decoration: none; border-bottom: 1px solid var(--tt-divider, #eceef2); }`

function buildToutiaoStyleVarsCss(styleId) {
  const preset = resolveToutiaoStylePreset(styleId)
  return Object.entries(preset.vars)
    .map(([key, value]) => `${key}: ${value};`)
    .join(' ')
}

function buildToutiaoTypographyCss(paragraphOptions, codeOptions) {
  const cssParts = []

  if (codeOptions && !codeOptions.followTheme) {
    cssParts.push(`#wenyan pre { font-size: ${codeOptions.fontSize}px; }`)
  }

  if (!paragraphOptions || paragraphOptions.followTheme) {
    return cssParts.join('\n')
  }

  const fontWeightMap = {
    light: 400,
    normal: 400,
    bold: 600
  }
  const letterSpacingMap = {
    small: '0px',
    normal: '0.25px',
    large: '0.6px',
    xlarge: '1px'
  }
  const lineHeightMap = {
    small: 1.6,
    normal: 1.78,
    large: 1.95,
    xlarge: 2.1
  }

  const paragraphMarginBottom = resolveToutiaoParagraphSpacing(paragraphOptions.paragraphSpacing, 1)

  cssParts.push(`
#wenyan {
  font-size: ${paragraphOptions.fontSize}px;
  font-family: ${resolveExportFontStack(paragraphOptions.fontFamily)};
  font-weight: ${fontWeightMap[paragraphOptions.fontWeight] || fontWeightMap.normal};
  letter-spacing: ${letterSpacingMap[paragraphOptions.letterSpacing] || letterSpacingMap.normal};
  line-height: ${lineHeightMap[paragraphOptions.lineHeight] || lineHeightMap.normal};
}
#wenyan p {
  margin-top: 0;
  margin-bottom: ${paragraphMarginBottom}em;
}
`)

  return cssParts.join('\n')
}

function buildWechatStyles(styleId, features, typography) {
  const preset = resolveWechatLayoutPreset(styleId)
  const { palette: basePalette, headingVariant } = preset
  const accent = typography.themeColor || basePalette.accent
  const accentStrong = typography.themeColor || basePalette.accentStrong
  const accentSoft = typography.themeColor
    ? withAlpha(accent, 0.08, basePalette.accentSoft)
    : basePalette.accentSoft
  const border = typography.themeColor
    ? withAlpha(accent, 0.24, basePalette.border)
    : basePalette.border
  const surface = typography.themeColor
    ? withAlpha(accent, 0.06, basePalette.surface)
    : basePalette.surface
  const tableStripe = typography.themeColor
    ? withAlpha(accent, 0.04, basePalette.tableStripe)
    : basePalette.tableStripe
  const headingAlign = features.headingCenter ? 'center' : 'left'
  const bodyFont = resolveExportFontStack(typography.bodyFont)
  const headingFont = resolveExportFontStack(typography.headingFont, bodyFont)
  const quoteFont = resolveExportFontStack(typography.quoteFont, bodyFont)
  const paragraphIndent = typography.paragraphIndent ? '2em' : '0'

  const palette = {
    ...basePalette,
    accent,
    accentStrong,
    accentSoft,
    border,
    surface,
    tableStripe
  }

  // 根据不同排版预设赋予差异化标题装饰（pill / ribbon / editorial / minimal）
  let h1Style = `margin:24px 0 20px;padding:0 0 12px;font-size:22px;font-weight:700;line-height:1.45;color:${palette.heading};border-bottom:2px solid ${palette.accent};text-align:${headingAlign};letter-spacing:.4px;font-family:${headingFont};`
  let h2Style = `margin:30px 0 16px;font-size:18px;font-weight:700;line-height:1.5;color:${palette.heading};letter-spacing:.4px;word-break:break-word;overflow-wrap:break-word;padding:0 0 9px;text-align:${headingAlign};border-bottom:1px solid ${palette.border};font-family:${headingFont};`
  let h2BadgeStyle = `display:inline-block;margin-right:9px;padding:2px 9px;font-size:12px;font-weight:700;line-height:1.45;color:#ffffff;background-color:${palette.accent};border-radius:999px;vertical-align:1px;letter-spacing:.4px;`

  if (headingVariant === 'ribbon') {
    h2Style = `margin:30px 0 16px;font-size:18px;font-weight:700;line-height:1.5;color:${palette.heading};letter-spacing:.3px;word-break:break-word;overflow-wrap:break-word;padding:8px 14px;background-color:${palette.surface};border-left:4px solid ${palette.accent};border-radius:0 8px 8px 0;text-align:${headingAlign};font-family:${headingFont};`
    h2BadgeStyle = `display:inline-block;margin-right:8px;font-size:13px;font-weight:800;color:${palette.accent};letter-spacing:.6px;`
  } else if (headingVariant === 'editorial') {
    h1Style = `margin:26px 0 22px;padding:0 0 14px;font-size:23px;font-weight:700;line-height:1.42;color:${palette.heading};border-bottom:1px solid ${palette.border};text-align:${headingAlign};letter-spacing:.6px;font-family:${headingFont};`
    h2Style = `margin:32px 0 18px;font-size:18.5px;font-weight:700;line-height:1.5;color:${palette.heading};letter-spacing:.5px;word-break:break-word;overflow-wrap:break-word;padding:0 0 8px;border-bottom:2px solid ${palette.accent};display:${features.headingCenter ? 'block' : 'block'};text-align:${headingAlign};font-family:${headingFont};`
    h2BadgeStyle = `display:inline-block;margin-right:8px;padding:1px 7px;font-size:11.5px;font-weight:700;color:${palette.accent};border:1px solid ${palette.accent};border-radius:4px;vertical-align:1px;letter-spacing:.8px;`
  } else if (headingVariant === 'minimal') {
    h1Style = `margin:26px 0 20px;padding:0 0 12px;font-size:22px;font-weight:700;line-height:1.4;color:${palette.heading};border-bottom:2px solid ${palette.heading};text-align:${headingAlign};letter-spacing:-.2px;font-family:${headingFont};`
    h2Style = `margin:30px 0 14px;font-size:18px;font-weight:700;line-height:1.5;color:${palette.heading};letter-spacing:.2px;word-break:break-word;overflow-wrap:break-word;padding:0 0 6px;border-bottom:1px solid ${palette.border};text-align:${headingAlign};font-family:${headingFont};`
    h2BadgeStyle = `display:inline-block;margin-right:8px;font-size:13px;font-weight:700;color:${palette.mutedText};font-family:ui-monospace,'SF Mono',Menlo,monospace;`
  }

  return {
    root: `max-width:100%;margin:0;padding:0 ${typography.sidePadding}px;font-family:${bodyFont};color:${palette.text};background-color:${palette.cardBg || '#ffffff'};font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};text-align:left;word-break:break-word;overflow-wrap:break-word;letter-spacing:${typography.letterSpacing}px;`,
    h1: h1Style,
    h2: h2Style,
    h2Badge: h2BadgeStyle,
    h3: `margin:22px 0 10px;padding-left:10px;font-size:16px;font-weight:700;line-height:1.5;color:${palette.heading};border-left:3px solid ${palette.accent};text-align:${headingAlign};letter-spacing:.3px;font-family:${headingFont};`,
    h4: `margin:18px 0 8px;font-size:15px;font-weight:700;line-height:1.55;color:${palette.heading};text-align:${headingAlign};letter-spacing:.3px;font-family:${headingFont};`,
    paragraph: `margin:0 0 ${typography.paragraphSpacing}px;font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};color:${palette.text};text-align:justify;letter-spacing:${typography.letterSpacing}px;word-break:break-word;overflow-wrap:break-word;text-indent:${paragraphIndent};`,
    paragraphCompact: `margin:0;font-size:${Math.max(13, typography.bodyFontSize - 1)}px;line-height:${typography.lineHeight};color:${palette.text};text-align:left;letter-spacing:${Math.max(0.1, typography.letterSpacing - 0.1)}px;font-family:${quoteFont};`,
    blockquote: `margin:20px 0;padding:14px 17px;background-color:${palette.surface};border-top:1px solid ${palette.border};border-right:1px solid ${palette.border};border-bottom:1px solid ${palette.border};border-left:4px solid ${palette.accent};border-radius:8px;color:${palette.text};font-size:${Math.max(13, typography.bodyFontSize - 1)}px;line-height:${typography.lineHeight};text-align:left;font-family:${quoteFont};`,
    list: `margin:0 0 ${typography.paragraphSpacing}px;padding-left:22px;color:${palette.text};text-align:left;`,
    listItem: `margin:6px 0;font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};color:${palette.text};text-align:left;letter-spacing:${Math.max(0.1, typography.letterSpacing - 0.1)}px;`,
    taskList: `margin:0 0 ${typography.paragraphSpacing}px;padding-left:4px;color:${palette.text};text-align:left;list-style:none;`,
    taskItem: `margin:6px 0;font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};color:${palette.text};text-align:left;letter-spacing:${Math.max(0.1, typography.letterSpacing - 0.1)}px;list-style:none;`,
    taskChecked: `color:${palette.accent};margin-right:6px;`,
    taskUnchecked: `color:${palette.taskUnchecked};margin-right:6px;`,
    strong: `font-weight:700;color:${palette.accentStrong};`,
    emphasis: `font-style:italic;color:${palette.text};`,
    deletion: `text-decoration:line-through;color:${palette.mutedText};`,
    inlineCode: `font-size:${Math.max(12, typography.codeFontSize - 0.5)}px;line-height:1.6;color:${palette.accentStrong};background-color:${palette.accentSoft};border:1px solid ${palette.border};padding:2px 6px;margin:0 2px;border-radius:5px;word-break:break-word;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;`,
    hr: `margin:28px 0;border:none;border-top:1px solid ${palette.border};`,
    image: 'display:block;max-width:100%;height:auto;margin:14px auto;border-radius:8px;',
    tableWrap: 'margin:20px 0;width:100%;overflow-x:auto;text-align:left;',
    table: `width:100%;table-layout:fixed;border-collapse:collapse;font-size:${typography.tableFontSize}px;line-height:1.65;text-align:left;border-top:2px solid ${palette.heading};border-bottom:1px solid ${palette.border};`,
    th: `padding:10px 12px;background-color:${palette.surface};color:${palette.heading};font-weight:700;text-align:left;border:1px solid ${palette.border};word-break:break-word;font-family:${headingFont};`,
    td: `padding:9px 12px;border:1px solid ${palette.border};color:${palette.text};text-align:left;vertical-align:top;word-break:break-word;font-family:${bodyFont};`,
    tableStripe: palette.tableStripe,
    link: `color:${palette.accent};text-decoration:none;border-bottom:1px solid ${palette.border};font-weight:500;word-break:break-word;`,
    linkSup: `font-size:12px;line-height:1.4;color:${palette.accent};font-weight:700;margin-left:2px;`,
    footnoteWrap: `margin-top:32px;padding-top:16px;border-top:1px solid ${palette.border};text-align:left;`,
    footnoteTitle: `margin:0 0 10px;font-size:14px;font-weight:700;line-height:1.5;color:${palette.heading};text-align:left;font-family:${headingFont};`,
    footnoteLine: `margin:4px 0;font-size:12.5px;line-height:1.65;color:${palette.mutedText};text-align:left;word-break:break-word;`,
    footnoteLink: `color:${palette.accent};text-decoration:none;border-bottom:1px solid ${palette.border};font-weight:500;word-break:break-word;`
  }
}

function buildWechatCodeThemeStyles(themeId, features, typography) {
  const theme = resolveWechatCodeThemePreset(themeId)
  const wrapMode = features.codeHorizontalScroll ? 'pre' : 'pre-wrap'
  const wordBreak = features.codeHorizontalScroll ? 'normal' : 'break-word'
  const overflowWrap = features.codeHorizontalScroll ? 'normal' : 'break-word'

  return {
    codePanel: `margin:18px 0;width:100%;box-sizing:border-box;background-color:${theme.panelBg};border-radius:10px;overflow-x:auto;border:1px solid ${theme.panelBorder};text-align:left;`,
    codeBar: `display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background-color:${theme.barBg};border-bottom:1px solid ${theme.barBorder};font-size:12px;line-height:1.5;color:${theme.barText};text-align:left;`,
    codeDots: 'display:inline-flex;align-items:center;gap:6px;',
    codeDotRed: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#ff5f57;',
    codeDotYellow: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#febc2e;',
    codeDotGreen: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#28c840;',
    codeLang: 'font-size:11px;letter-spacing:1px;text-transform:uppercase;font-family:ui-monospace,"SF Mono",Menlo,monospace;',
    codeContent: `display:block;margin:0;padding:14px 16px;overflow-x:auto;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:${typography.codeFontSize}px;line-height:${typography.codeLineHeight};color:${theme.codeText};text-align:left;white-space:${wrapMode};word-break:${wordBreak};overflow-wrap:${overflowWrap};`,
    codePlainWrap: `margin:18px 0;padding:14px 16px;background-color:${theme.panelBg};border:1px solid ${theme.panelBorder};border-radius:10px;overflow-x:auto;`,
    codePlainContent: `display:block;margin:0;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;color:${theme.codeText};font-size:${typography.codeFontSize}px;line-height:${typography.codeLineHeight};white-space:${wrapMode};word-break:${wordBreak};overflow-wrap:${overflowWrap};`,
    codeLineWrap: `display:grid;grid-template-columns:auto 1fr;column-gap:12px;white-space:pre;`,
    codeLineNo: `display:inline-block;min-width:24px;padding-right:4px;text-align:right;color:${withAlpha(theme.codeText, 0.45, theme.codeText)};user-select:none;`,
    codeLineBody: 'display:inline-block;white-space:pre;',
    codeToken: theme.token
  }
}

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

function getCodeTokenStyle(className = '', tokenTheme) {
  const token = tokenTheme || {}
  const classes = className.split(/\s+/).filter(Boolean)
  if (!classes.length) return ''

  if (classes.some((name) => name.includes('comment'))) return `color:${token.comment};`
  if (classes.some((name) => name.includes('string') || name.includes('char'))) return `color:${token.string};`
  if (classes.some((name) => name.includes('number') || name.includes('literal'))) return `color:${token.number};`
  if (classes.some((name) => name.includes('keyword') || name.includes('operator'))) return `color:${token.keyword};`
  if (classes.some((name) => name.includes('title') || name.includes('function'))) return `color:${token.title};`
  if (classes.some((name) => name.includes('built_in') || name.includes('class'))) return `color:${token.builtin};`
  if (classes.some((name) => name.includes('attr') || name.includes('property'))) return `color:${token.attr};`
  if (classes.some((name) => name.includes('variable') || name.includes('params'))) return `color:${token.variable};`
  if (classes.some((name) => name.includes('type'))) return `color:${token.type};`
  if (classes.some((name) => name.includes('punctuation') || name.includes('symbol'))) return `color:${token.punctuation};`

  return ''
}

function inlineHighlightedTokens(highlighted, doc, tokenTheme) {
  const holder = doc.createElement('div')
  holder.innerHTML = highlighted

  holder.querySelectorAll('*').forEach((element) => {
    const style = getCodeTokenStyle(element.className, tokenTheme)
    if (style) element.setAttribute('style', style)
    element.removeAttribute('class')
  })

  return holder.innerHTML
}

async function highlightCodeWithInlineTokens(codeText, language, doc, tokenTheme) {
  const hljs = await getHighlightJs()
  const normalized = normalizeCodeText(codeText)

  if (!normalized.trim()) return ''

  try {
    if (language && hljs.getLanguage(language)) {
      const highlighted = hljs.highlight(normalized, {
        language,
        ignoreIllegals: true
      }).value
      return inlineHighlightedTokens(highlighted, doc, tokenTheme)
    }

    const highlighted = hljs.highlightAuto(normalized).value
    return inlineHighlightedTokens(highlighted, doc, tokenTheme)
  } catch {
    return escapeHtml(normalized)
  }
}

async function buildLineNumberCodeHtml(source, language, doc, tokenTheme, codeThemeStyles) {
  const lines = normalizeCodeText(source).split('\n')
  if (!lines.length) lines.push('')

  const rows = await Promise.all(
    lines.map(async (line, index) => {
      const highlighted = await highlightCodeWithInlineTokens(line || ' ', language, doc, tokenTheme)
      const safeLine = highlighted || '&nbsp;'
      return `<span style="${codeThemeStyles.codeLineWrap}"><span style="${codeThemeStyles.codeLineNo}">${
        index + 1
      }</span><span style="${codeThemeStyles.codeLineBody}">${safeLine}</span></span>`
    })
  )

  return rows.join('')
}

function getWechatAlertConfig(type) {
  const token = String(type || '').trim().toUpperCase()
  const mapping = {
    NOTE: {
      title: '说明',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#eff6ff;border:1px solid #bfdbfe;border-left:4px solid #2563eb;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#1d4ed8;'
    },
    TIP: {
      title: '排版小贴士',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#ecfdf5;border:1px solid #a7f3d0;border-left:4px solid #047857;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#047857;'
    },
    IMPORTANT: {
      title: '重要',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#f5f3ff;border:1px solid #ddd6fe;border-left:4px solid #6d28d9;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#6d28d9;'
    },
    WARNING: {
      title: '注意',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#fffbeb;border:1px solid #fde68a;border-left:4px solid #b45309;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#b45309;'
    },
    CAUTION: {
      title: '警告',
      panel: 'margin:20px 0;padding:14px 16px;background-color:#fef2f2;border:1px solid #fecaca;border-left:4px solid #b91c1c;border-radius:8px;box-sizing:border-box;',
      heading: 'margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.6;color:#b91c1c;'
    }
  }

  return mapping[token] || null
}

function transformWechatAlerts(root, doc, styles) {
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
      setInlineStyle(contentParagraph, styles.paragraphCompact)
      section.appendChild(contentParagraph)
    }

    const remaining = [...quote.children]
    remaining.forEach((child) => {
      if (child === firstParagraph) return
      if (child.tagName === 'P') {
        setInlineStyle(child, styles.paragraphCompact)
      }
      if (child.tagName === 'UL' || child.tagName === 'OL') {
        setInlineStyle(child, styles.list)
      }
      section.appendChild(child)
    })

    quote.replaceWith(section)
  })
}

async function highlightToutiaoCodeBlocks(root, doc, codeOptions) {
  const theme = codeOptions.followTheme
    ? resolveToutiaoCodeThemePreset('github')
    : resolveToutiaoCodeThemePreset(codeOptions.highlightTheme)
  const blocks = [...root.querySelectorAll('pre')]

  for (const pre of blocks) {
    const code = pre.querySelector('code') || pre
    const language = getCodeLanguage(code)
    const source = code.textContent || ''
    const highlighted = await highlightCodeWithInlineTokens(source, language, doc, theme.token)

    const normalizedSource = normalizeCodeText(source)
    const bodyContent = highlighted || escapeHtml(normalizedSource)
    const fontSize = codeOptions.followTheme ? 13 : codeOptions.fontSize

    if (!codeOptions.macStyle) {
      setInlineStyle(
        pre,
        `margin:16px 0;padding:12px 14px;border-radius:8px;border:1px solid ${theme.panelBorder};background:${theme.panelBg};overflow-x:auto;`
      )
      setInlineStyle(
        code,
        `display:block;margin:0;padding:0;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:${fontSize}px;line-height:1.75;color:${theme.codeText};white-space:pre-wrap;word-break:break-word;overflow-wrap:break-word;`
      )
      code.innerHTML = bodyContent
      continue
    }

    const panel = doc.createElement('section')
    setInlineStyle(
      panel,
      `margin:16px 0;border-radius:9px;border:1px solid ${theme.panelBorder};background:${theme.panelBg};overflow:hidden;`
    )

    const titleBar = doc.createElement('section')
    setInlineStyle(
      titleBar,
      `display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background:${theme.barBg};border-bottom:1px solid ${theme.barBorder};font-size:11px;color:${theme.barText};`
    )

    const dots = doc.createElement('span')
    setInlineStyle(dots, 'display:inline-flex;align-items:center;gap:6px;')

    const dotRed = doc.createElement('span')
    const dotYellow = doc.createElement('span')
    const dotGreen = doc.createElement('span')
    setInlineStyle(dotRed, 'display:inline-block;width:9px;height:9px;border-radius:999px;background:#ff5f57;')
    setInlineStyle(dotYellow, 'display:inline-block;width:9px;height:9px;border-radius:999px;background:#febc2e;')
    setInlineStyle(dotGreen, 'display:inline-block;width:9px;height:9px;border-radius:999px;background:#28c840;')
    dots.append(dotRed, dotYellow, dotGreen)

    const lang = doc.createElement('span')
    setInlineStyle(lang, 'text-transform:uppercase;letter-spacing:0.8px;font-family:ui-monospace,"SF Mono",Menlo,monospace;')
    lang.textContent = language || 'text'

    titleBar.append(dots, lang)

    const body = doc.createElement('code')
    setInlineStyle(
      body,
      `display:block;padding:13px 15px;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:${fontSize}px;line-height:1.75;color:${theme.codeText};white-space:pre-wrap;word-break:break-word;overflow-wrap:break-word;overflow-x:auto;`
    )
    body.innerHTML = bodyContent

    panel.append(titleBar, body)
    pre.replaceWith(panel)
  }
}

async function transformWechatCodeBlocks(root, doc, styles, codeThemeStyles, features) {
  const blocks = [...root.querySelectorAll('pre')]
  for (const pre of blocks) {
    const code = pre.querySelector('code') || pre
    const language = getCodeLanguage(code)

    const highlighted = features.codeLineNumbers
      ? await buildLineNumberCodeHtml(code.textContent || '', language, doc, codeThemeStyles.codeToken, codeThemeStyles)
      : await highlightCodeWithInlineTokens(
          code.textContent || '',
          language,
          doc,
          codeThemeStyles.codeToken
        )

    if (!features.macCodeBlock) {
      setInlineStyle(pre, codeThemeStyles.codePlainWrap)
      setInlineStyle(code, codeThemeStyles.codePlainContent)
      code.innerHTML = highlighted || escapeHtml(normalizeCodeText(code.textContent || ''))
      continue
    }

    const panel = doc.createElement('section')
    panel.dataset.sujianWechatCode = '1'
    setInlineStyle(panel, codeThemeStyles.codePanel)

    const titleBar = doc.createElement('section')
    setInlineStyle(titleBar, codeThemeStyles.codeBar)

    const dots = doc.createElement('span')
    setInlineStyle(dots, codeThemeStyles.codeDots)

    const dotRed = doc.createElement('span')
    setInlineStyle(dotRed, codeThemeStyles.codeDotRed)
    const dotYellow = doc.createElement('span')
    setInlineStyle(dotYellow, codeThemeStyles.codeDotYellow)
    const dotGreen = doc.createElement('span')
    setInlineStyle(dotGreen, codeThemeStyles.codeDotGreen)
    dots.append(dotRed, dotYellow, dotGreen)

    const lang = doc.createElement('span')
    setInlineStyle(lang, codeThemeStyles.codeLang)
    lang.textContent = language || 'text'

    titleBar.append(dots, lang)

    const body = doc.createElement('code')
    body.dataset.sujianWechatCodeBody = '1'
    setInlineStyle(body, codeThemeStyles.codeContent)
    body.innerHTML = highlighted || escapeHtml(normalizeCodeText(code.textContent || ''))

    panel.append(titleBar, body)
    pre.replaceWith(panel)
  }
}

function transformWechatTables(root, doc, styles) {
  const tables = [...root.querySelectorAll('table')]
  tables.forEach((table) => {
    const wrapper = doc.createElement('section')
    setInlineStyle(wrapper, styles.tableWrap)
    table.parentNode?.insertBefore(wrapper, table)
    wrapper.appendChild(table)

    setInlineStyle(table, styles.table)
    table.querySelectorAll('th').forEach((th) => {
      setInlineStyle(th, `${styles.th}text-align:${resolveCellAlign(th)};`)
    })

    table.querySelectorAll('td').forEach((td) => {
      setInlineStyle(td, `${styles.td}text-align:${resolveCellAlign(td)};`)
    })

    table.querySelectorAll('tbody tr').forEach((row, index) => {
      if (index % 2 === 1) row.setAttribute('style', `background-color:${styles.tableStripe};`)
    })
  })
}

function transformWechatTaskLists(root, doc, styles) {
  const taskItems = [...root.querySelectorAll('li')].filter((li) => li.querySelector('input[type="checkbox"]'))
  taskItems.forEach((li) => {
    const list = li.closest('ul,ol')
    if (list) setInlineStyle(list, styles.taskList)

    const checkbox = li.querySelector('input[type="checkbox"]')
    const checked = checkbox?.hasAttribute('checked') || checkbox?.checked
    checkbox?.remove()

    const marker = doc.createElement('span')
    setInlineStyle(marker, checked ? styles.taskChecked : styles.taskUnchecked)
    marker.textContent = checked ? '☑' : '☐'

    li.prepend(marker)
    setInlineStyle(li, styles.taskItem)
  })
}

function collectWechatFootnotes(root, doc, styles) {
  const indexByHref = new Map()
  const footnotes = []

  root.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href')?.trim() || ''
    if (!href) return

    if (!/^https?:\/\//i.test(href)) {
      setInlineStyle(link, styles.footnoteLink)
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
    setInlineStyle(sup, styles.linkSup)
    sup.textContent = `[${index}]`
    holder.appendChild(sup)
    link.replaceWith(holder)
  })

  return footnotes
}

function appendWechatFootnotes(root, doc, footnotes, styles) {
  if (!footnotes.length) return

  const wrap = doc.createElement('section')
  setInlineStyle(wrap, styles.footnoteWrap)

  const title = doc.createElement('h4')
  setInlineStyle(title, styles.footnoteTitle)
  title.textContent = '参考资料与相关链接'
  wrap.appendChild(title)

  footnotes.forEach((item) => {
    const line = doc.createElement('p')
    setInlineStyle(line, styles.footnoteLine)

    const prefix = doc.createTextNode(`[${item.index}] ${item.title}：`)
    const link = doc.createElement('a')
    link.href = item.href
    setInlineStyle(link, styles.footnoteLink)
    link.textContent = item.href

    line.append(prefix, link)
    wrap.appendChild(line)
  })

  root.appendChild(wrap)
}

async function buildWechatSection(html, options = {}) {
  const normalizedOptions = normalizeWechatExportOptions(options)
  const styles = buildWechatStyles(
    normalizedOptions.styleId,
    normalizedOptions.wechatFeatures,
    normalizedOptions.wechatTypography
  )
  const codeThemeStyles = buildWechatCodeThemeStyles(
    normalizedOptions.codeThemeId,
    normalizedOptions.wechatFeatures,
    normalizedOptions.wechatTypography
  )

  const parser = new DOMParser()
  const documentNode = parser.parseFromString(`<section data-sujian-root="1">${html}</section>`, 'text/html')
  const root = documentNode.body.firstElementChild
  if (!root) return ''

  setInlineStyle(root, styles.root)

  transformWechatAlerts(root, documentNode, styles)

  await transformWechatCodeBlocks(
    root,
    documentNode,
    styles,
    codeThemeStyles,
    normalizedOptions.wechatFeatures
  )
  transformWechatTables(root, documentNode, styles)
  transformWechatTaskLists(root, documentNode, styles)

  root.querySelectorAll('h1').forEach((heading) => setInlineStyle(heading, styles.h1))

  let h2Index = 0
  root.querySelectorAll('h2').forEach((heading) => {
    h2Index += 1
    setInlineStyle(heading, styles.h2)
    heading.id = `section-${h2Index}`
    if (normalizedOptions.wechatFeatures.headingNumbering) {
      const badge = documentNode.createElement('span')
      setInlineStyle(badge, styles.h2Badge)
      badge.textContent = formatIndex(h2Index)
      heading.prepend(badge)
    }
  })

  root.querySelectorAll('h3').forEach((heading) => setInlineStyle(heading, styles.h3))
  root.querySelectorAll('h4').forEach((heading) => setInlineStyle(heading, styles.h4))

  root.querySelectorAll('p').forEach((paragraph) => setInlineStyle(paragraph, styles.paragraph))

  root.querySelectorAll('blockquote').forEach((blockquote) => {
    setInlineStyle(blockquote, styles.blockquote)
    const paragraphs = [...blockquote.querySelectorAll('p')]
    paragraphs.forEach((paragraph, index) => {
      const isLast = index === paragraphs.length - 1
      setInlineStyle(paragraph, `${styles.paragraphCompact}${isLast ? '' : 'margin:0 0 8px;'}`)
    })
    blockquote.querySelectorAll('ul,ol').forEach((list) => setInlineStyle(list, styles.list))
    blockquote.querySelectorAll('li').forEach((item) => setInlineStyle(item, styles.listItem))
  })

  root.querySelectorAll('ul,ol').forEach((list) => {
    if (list.getAttribute('style')) return
    setInlineStyle(list, styles.list)
  })
  root.querySelectorAll('li').forEach((item) => {
    if (item.getAttribute('style')) return
    setInlineStyle(item, styles.listItem)
  })

  root.querySelectorAll('strong').forEach((node) => setInlineStyle(node, styles.strong))
  root.querySelectorAll('em').forEach((node) => setInlineStyle(node, styles.emphasis))
  root.querySelectorAll('del').forEach((node) => setInlineStyle(node, styles.deletion))

  root.querySelectorAll('code').forEach((node) => {
    if (node.dataset.sujianWechatCodeBody === '1') return
    setInlineStyle(node, styles.inlineCode)
  })

  root.querySelectorAll('a[href]').forEach((node) => setInlineStyle(node, styles.link))

  root.querySelectorAll('img').forEach((image) => setInlineStyle(image, styles.image))
  root.querySelectorAll('hr').forEach((line) => setInlineStyle(line, styles.hr))

  if (normalizedOptions.wechatFeatures.linkAsFootnote) {
    const footnotes = collectWechatFootnotes(root, documentNode, styles)
    appendWechatFootnotes(root, documentNode, footnotes, styles)
  }

  return root.outerHTML
}

/**
 * 构建纯内联样式的今日头条富文本片段，可直接复制到今日头条图文编辑器（无需外部 <style>）。
 */
export async function buildToutiaoCopyFragment(markdown, options = {}) {
  const preview = resolveToutiaoPreviewTheme(options)
  const { vars, paragraph, code } = preview
  const body = await renderExportBody(markdown)

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<section data-sujian-toutiao="1">${body}</section>`, 'text/html')
  const root = doc.body.firstElementChild
  if (!root) return ''

  setInlineStyle(
    root,
    `font-family:${paragraph.fontStack};font-size:${paragraph.fontSize}px;font-weight:${paragraph.fontWeight};line-height:${paragraph.lineHeight};letter-spacing:${paragraph.letterSpacingPx}px;color:${vars['--tt-text']};background-color:#ffffff;`
  )

  await highlightToutiaoCodeBlocks(root, doc, {
    ...code,
    macStyle: code.followTheme ? false : code.macStyle
  })

  root.querySelectorAll('h1').forEach((el) => {
    setInlineStyle(
      el,
      `margin:12px 0 18px;padding-bottom:12px;border-bottom:1px solid ${vars['--tt-divider']};font-size:24px;font-weight:700;line-height:1.4;color:${vars['--tt-heading']};`
    )
  })

  root.querySelectorAll('h2').forEach((el) => {
    setInlineStyle(
      el,
      `margin:26px 0 14px;font-size:19px;font-weight:700;line-height:1.5;color:${vars['--tt-heading']};`
    )
    const bar = doc.createElement('span')
    setInlineStyle(
      bar,
      `display:inline-block;width:4px;height:17px;margin-right:9px;border-radius:999px;background-color:${vars['--tt-accent']};vertical-align:-2px;`
    )
    el.prepend(bar)
  })

  root.querySelectorAll('h3').forEach((el) => {
    setInlineStyle(
      el,
      `margin:20px 0 10px;padding-left:10px;border-left:3px solid ${vars['--tt-accent']};font-size:17px;font-weight:600;line-height:1.5;color:${vars['--tt-heading']};`
    )
  })

  root.querySelectorAll('h4,h5,h6').forEach((el) => {
    setInlineStyle(el, `margin:16px 0 8px;font-size:15.5px;font-weight:600;color:${vars['--tt-heading']};`)
  })

  root.querySelectorAll('p').forEach((el) => {
    setInlineStyle(el, `margin:0 0 ${paragraph.paragraphSpacingEm}em;line-height:inherit;color:${vars['--tt-text']};`)
  })

  root.querySelectorAll('blockquote').forEach((el) => {
    setInlineStyle(
      el,
      `margin:18px 0;padding:12px 16px;background-color:${vars['--tt-quote-bg']};border-left:3px solid ${vars['--tt-quote-bar']};border-radius:0 8px 8px 0;color:${vars['--tt-quote-text']};`
    )
    el.querySelectorAll('p').forEach((p, idx, list) => {
      setInlineStyle(p, `margin:0${idx < list.length - 1 ? ' 0 8px' : ''};color:${vars['--tt-quote-text']};`)
    })
  })

  root.querySelectorAll('ul,ol').forEach((el) => {
    setInlineStyle(el, `margin:0 0 1em;padding-left:22px;color:${vars['--tt-text']};`)
  })
  root.querySelectorAll('li').forEach((el) => {
    setInlineStyle(el, 'margin:5px 0;line-height:1.75;')
  })

  root.querySelectorAll('strong').forEach((el) => {
    setInlineStyle(el, `font-weight:700;color:${vars['--tt-heading']};`)
  })

  root.querySelectorAll('code').forEach((el) => {
    if (el.closest('pre') || el.closest('section[style*="border-radius:9px"]')) return
    setInlineStyle(
      el,
      `color:${vars['--tt-inline-code']};background-color:${vars['--tt-inline-code-bg']};padding:2px 6px;border-radius:4px;font-size:0.88em;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;`
    )
  })

  root.querySelectorAll('table').forEach((table) => {
    setInlineStyle(
      table,
      `width:100%;margin:18px 0;border-collapse:collapse;font-size:14px;border:1px solid ${vars['--tt-table-border']};`
    )
    table.querySelectorAll('th').forEach((th) => {
      setInlineStyle(
        th,
        `padding:10px 12px;background-color:${vars['--tt-table-head-bg']};color:${vars['--tt-heading']};font-weight:600;border:1px solid ${vars['--tt-table-border']};text-align:left;`
      )
    })
    table.querySelectorAll('td').forEach((td) => {
      setInlineStyle(
        td,
        `padding:9px 12px;border:1px solid ${vars['--tt-table-border']};color:${vars['--tt-text']};text-align:left;`
      )
    })
  })

  root.querySelectorAll('a[href]').forEach((a) => {
    setInlineStyle(a, `color:${vars['--tt-link']};text-decoration:none;border-bottom:1px solid ${vars['--tt-divider']};`)
  })
  root.querySelectorAll('img').forEach((img) => {
    setInlineStyle(img, 'display:block;max-width:100%;height:auto;margin:16px auto;border-radius:8px;')
  })
  root.querySelectorAll('hr').forEach((hr) => {
    setInlineStyle(hr, `margin:24px 0;border:none;border-top:1px solid ${vars['--tt-divider']};`)
  })

  return root.outerHTML
}

/**
 * 构建纯内联样式的微信公众号富文本片段，可直接粘贴进微信公众号后台编辑器。
 */
export async function buildWechatCopyFragment(markdown, options = {}) {
  const normalizedOptions = normalizeWechatExportOptions(options)
  const body = await renderExportBody(markdown)
  return buildWechatSection(body, normalizedOptions)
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

export async function buildToutiaoExportHtml(title, markdown, options = {}) {
  const normalizedOptions = normalizeToutiaoExportOptions(options)
  const styleVarsCss = buildToutiaoStyleVarsCss(normalizedOptions.styleId)
  const toutiaoTypographyCss = buildToutiaoTypographyCss(
    normalizedOptions.toutiaoParagraph,
    normalizedOptions.toutiaoCode
  )

  const [body, embeddedKatexCss] = await Promise.all([
    renderExportBody(markdown),
    getEmbeddedKatexCss()
  ])

  const parser = new DOMParser()
  const toutiaoDoc = parser.parseFromString(`<section id="wenyan">${body}</section>`, 'text/html')
  const section = toutiaoDoc.querySelector('#wenyan')
  if (section) {
    await highlightToutiaoCodeBlocks(section, toutiaoDoc, {
      ...normalizedOptions.toutiaoCode,
      macStyle: normalizedOptions.toutiaoCode.followTheme
        ? false
        : normalizedOptions.toutiaoCode.macStyle
    })
  }
  const article = section?.innerHTML || body

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)} · 今日头条</title>
<style>
  :root { color-scheme: light; }
  :root {
    ${styleVarsCss}
  }
  body {
    margin: 0;
    background: var(--tt-page-bg, #f4f5f7);
    color: var(--tt-text, #22262e);
    font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  }
  main {
    max-width: 820px;
    margin: 0 auto;
    padding: 40px 24px 20vh;
  }
  #wenyan {
    background: var(--tt-card-bg, #ffffff);
    padding: 36px 34px;
    border-radius: 12px;
    box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  }
  ${TOUTIAO_EXPORT_CSS}
  ${toutiaoTypographyCss}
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

export async function buildWechatExportHtml(title, markdown, options = {}) {
  const normalizedOptions = normalizeWechatExportOptions(options)
  const preset = resolveWechatLayoutPreset(normalizedOptions.styleId)
  const [body, embeddedKatexCss] = await Promise.all([
    renderExportBody(markdown),
    getEmbeddedKatexCss()
  ])
  const section = await buildWechatSection(body, normalizedOptions)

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
    background: ${preset.palette.pageBg || '#f5f5f5'};
    padding: 28px 16px;
  }
  main {
    width: min(760px, 100%);
    margin: 0 auto;
    background: ${preset.palette.cardBg || '#ffffff'};
    border-radius: 12px;
    box-shadow: 0 10px 32px rgba(15, 23, 42, 0.08);
    padding: 28px 24px;
    box-sizing: border-box;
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
