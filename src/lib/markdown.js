import { Marked } from 'marked'

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/
const FENCE_RE = /^\s*(```|~~~)/
const DATA_URI_RE = /data:[\w./+-]+;base64,[A-Za-z0-9+/=]+/g
const CJK_RE = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g
const WORD_RE = /[A-Za-z0-9À-ɏ]+/g
const KATEX_FONT_SOURCE_RE =
  /src:url\(fonts\/(KaTeX_[^)]+\.woff2)\) format\("woff2"\),url\(fonts\/[^)]+\) format\("woff"\),url\(fonts\/[^)]+\) format\("truetype"\)/g

export const DEFAULT_TOUTIAO_EXPORT_STYLE_ID = 'toutiao_default'
export const DEFAULT_WECHAT_EXPORT_STYLE_ID = 'wechat_default'
export const DEFAULT_WECHAT_CODE_THEME_ID = 'wechat_mac_dark'

const DEFAULT_TOUTIAO_PARAGRAPH_STYLE = Object.freeze({
  followTheme: true,
  fontSize: 16,
  fontFamily: 'sans',
  fontWeight: 'normal',
  letterSpacing: 'normal',
  lineHeight: 'normal',
  paragraphSpacing: 'normal'
})

const DEFAULT_TOUTIAO_CODE_STYLE = Object.freeze({
  followTheme: true,
  macStyle: true,
  fontSize: 12,
  highlightTheme: 'github'
})

const DEFAULT_WECHAT_FEATURES = Object.freeze({
  headingNumbering: true,
  headingCenter: false,
  linkAsFootnote: true,
  macCodeBlock: true,
  codeLineNumbers: false,
  codeHorizontalScroll: false
})

const DEFAULT_WECHAT_TYPO = Object.freeze({
  themeColor: '',
  bodyFont: 'default',
  headingFont: 'follow',
  quoteFont: 'follow',
  bodyFontSize: 15,
  lineHeight: 1.85,
  paragraphSpacing: 16,
  sidePadding: 0,
  letterSpacing: 0.4,
  paragraphIndent: false,
  tableFontSize: 13.5,
  codeFontSize: 13,
  codeLineHeight: 1.65
})

const TOUTIAO_STYLE_PRESET_LIST = Object.freeze([
  {
    id: DEFAULT_TOUTIAO_EXPORT_STYLE_ID,
    label: '默认',
    vars: {
      '--tt-page-bg': '#fafafa',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#1f2937',
      '--tt-heading': '#111827',
      '--tt-accent': '#ff403a',
      '--tt-inline-code': '#1e6bb8',
      '--tt-link': '#0069c2',
      '--tt-quote-text': '#999999',
      '--tt-quote-bar': '#f2f2f2',
      '--tt-table-border': '#d8d8d8',
      '--tt-code-bg': '#ffffff',
      '--tt-code-border': '#e8e8e8',
      '--tt-divider': '#e8e8e8'
    }
  },
  {
    id: 'toutiao_orange_heart',
    label: 'Orange Heart',
    vars: {
      '--tt-page-bg': '#fff8f1',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#4a2f1b',
      '--tt-heading': '#2f1d10',
      '--tt-accent': '#ff8f3f',
      '--tt-inline-code': '#c2410c',
      '--tt-link': '#ea580c',
      '--tt-quote-text': '#8f5c3b',
      '--tt-quote-bar': '#fed7aa',
      '--tt-table-border': '#fdba74',
      '--tt-code-bg': '#fff7ed',
      '--tt-code-border': '#fdba74',
      '--tt-divider': '#fcd9bd'
    }
  },
  {
    id: 'toutiao_rainbow',
    label: 'Rainbow',
    vars: {
      '--tt-page-bg': '#f8fafc',
      '--tt-card-bg': 'linear-gradient(135deg, #ffffff 0%, #fef2f2 30%, #eff6ff 68%, #f0fdf4 100%)',
      '--tt-text': '#1f2937',
      '--tt-heading': '#111827',
      '--tt-accent': '#ec4899',
      '--tt-inline-code': '#7c3aed',
      '--tt-link': '#2563eb',
      '--tt-quote-text': '#6b7280',
      '--tt-quote-bar': '#c4b5fd',
      '--tt-table-border': '#d8b4fe',
      '--tt-code-bg': '#ffffff',
      '--tt-code-border': '#e5e7eb',
      '--tt-divider': '#e5e7eb'
    }
  },
  {
    id: 'toutiao_lapis',
    label: 'Lapis',
    vars: {
      '--tt-page-bg': '#f0f9ff',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#0f172a',
      '--tt-heading': '#0b1f4a',
      '--tt-accent': '#1d4ed8',
      '--tt-inline-code': '#2563eb',
      '--tt-link': '#1e40af',
      '--tt-quote-text': '#334155',
      '--tt-quote-bar': '#93c5fd',
      '--tt-table-border': '#bfdbfe',
      '--tt-code-bg': '#eff6ff',
      '--tt-code-border': '#bfdbfe',
      '--tt-divider': '#cbd5e1'
    }
  },
  {
    id: 'toutiao_pie',
    label: 'Pie',
    vars: {
      '--tt-page-bg': '#fefce8',
      '--tt-card-bg': '#fffdf6',
      '--tt-text': '#3f3212',
      '--tt-heading': '#1f2937',
      '--tt-accent': '#eab308',
      '--tt-inline-code': '#b45309',
      '--tt-link': '#b45309',
      '--tt-quote-text': '#7c6a35',
      '--tt-quote-bar': '#fde68a',
      '--tt-table-border': '#fde68a',
      '--tt-code-bg': '#fff7cc',
      '--tt-code-border': '#fcd34d',
      '--tt-divider': '#fcd34d'
    }
  },
  {
    id: 'toutiao_maize',
    label: 'Maize',
    vars: {
      '--tt-page-bg': '#fffbeb',
      '--tt-card-bg': '#fffef7',
      '--tt-text': '#3f2f0f',
      '--tt-heading': '#422006',
      '--tt-accent': '#d97706',
      '--tt-inline-code': '#92400e',
      '--tt-link': '#b45309',
      '--tt-quote-text': '#7c5e2f',
      '--tt-quote-bar': '#fcd34d',
      '--tt-table-border': '#fcd34d',
      '--tt-code-bg': '#fffbeb',
      '--tt-code-border': '#fcd34d',
      '--tt-divider': '#fcd34d'
    }
  },
  {
    id: 'toutiao_purple',
    label: 'Purple',
    vars: {
      '--tt-page-bg': '#faf5ff',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#312e81',
      '--tt-heading': '#4c1d95',
      '--tt-accent': '#9333ea',
      '--tt-inline-code': '#7e22ce',
      '--tt-link': '#7e22ce',
      '--tt-quote-text': '#6d28d9',
      '--tt-quote-bar': '#d8b4fe',
      '--tt-table-border': '#e9d5ff',
      '--tt-code-bg': '#f5f3ff',
      '--tt-code-border': '#e9d5ff',
      '--tt-divider': '#e9d5ff'
    }
  },
  {
    id: 'toutiao_mint_cat',
    label: '物理猫-薄荷',
    vars: {
      '--tt-page-bg': '#ecfeff',
      '--tt-card-bg': '#f8fffe',
      '--tt-text': '#164e63',
      '--tt-heading': '#0f766e',
      '--tt-accent': '#14b8a6',
      '--tt-inline-code': '#0f766e',
      '--tt-link': '#0f766e',
      '--tt-quote-text': '#0f766e',
      '--tt-quote-bar': '#99f6e4',
      '--tt-table-border': '#99f6e4',
      '--tt-code-bg': '#f0fdfa',
      '--tt-code-border': '#99f6e4',
      '--tt-divider': '#99f6e4'
    }
  }
])

const WECHAT_LAYOUT_PRESET_LIST = Object.freeze([
  {
    id: DEFAULT_WECHAT_EXPORT_STYLE_ID,
    label: '默认（红）',
    palette: {
      heading: '#18181b',
      text: '#27272a',
      mutedText: '#71717a',
      accent: '#d93829',
      accentStrong: '#b91c1c',
      border: '#e5e5e5',
      surface: '#f7f7f7',
      tableStripe: '#f7f7f7',
      taskUnchecked: '#94a3b8'
    }
  },
  {
    id: 'wechat_blue',
    label: '科技蓝',
    palette: {
      heading: '#0f172a',
      text: '#1e293b',
      mutedText: '#64748b',
      accent: '#2563eb',
      accentStrong: '#1d4ed8',
      border: '#dbeafe',
      surface: '#eff6ff',
      tableStripe: '#f8fafc',
      taskUnchecked: '#94a3b8'
    }
  },
  {
    id: 'wechat_green',
    label: '青野绿',
    palette: {
      heading: '#14532d',
      text: '#1f2937',
      mutedText: '#4b5563',
      accent: '#059669',
      accentStrong: '#047857',
      border: '#bbf7d0',
      surface: '#f0fdf4',
      tableStripe: '#f7fee7',
      taskUnchecked: '#86efac'
    }
  },
  {
    id: 'wechat_gray',
    label: '简约灰',
    palette: {
      heading: '#111827',
      text: '#1f2937',
      mutedText: '#6b7280',
      accent: '#4b5563',
      accentStrong: '#111827',
      border: '#d1d5db',
      surface: '#f3f4f6',
      tableStripe: '#f9fafb',
      taskUnchecked: '#9ca3af'
    }
  }
])

const WECHAT_CODE_THEME_PRESET_LIST = Object.freeze([
  {
    id: DEFAULT_WECHAT_CODE_THEME_ID,
    label: 'Mac 深色',
    panelBg: '#18181b',
    panelBorder: '#18181b',
    barBg: 'rgba(255,255,255,.06)',
    barBorder: '#3f3f46',
    barText: '#d4d4d8',
    codeText: '#e4e4e7',
    token: {
      comment: '#a1a1aa',
      string: '#86efac',
      number: '#fbbf24',
      keyword: '#f87171',
      title: '#60a5fa',
      builtin: '#67e8f9',
      attr: '#f472b6',
      variable: '#f8fafc',
      type: '#c4b5fd',
      punctuation: '#d4d4d8'
    }
  },
  {
    id: 'wechat_github',
    label: 'GitHub',
    panelBg: '#f6f8fa',
    panelBorder: '#d0d7de',
    barBg: '#eef2f6',
    barBorder: '#d0d7de',
    barText: '#57606a',
    codeText: '#24292f',
    token: {
      comment: '#6e7781',
      string: '#0a3069',
      number: '#0550ae',
      keyword: '#cf222e',
      title: '#8250df',
      builtin: '#953800',
      attr: '#116329',
      variable: '#24292f',
      type: '#8250df',
      punctuation: '#24292f'
    }
  },
  {
    id: 'wechat_monokai',
    label: 'Monokai',
    panelBg: '#272822',
    panelBorder: '#3e3d32',
    barBg: '#3e3d32',
    barBorder: '#4b4b41',
    barText: '#f8f8f2',
    codeText: '#f8f8f2',
    token: {
      comment: '#75715e',
      string: '#e6db74',
      number: '#ae81ff',
      keyword: '#f92672',
      title: '#a6e22e',
      builtin: '#66d9ef',
      attr: '#fd971f',
      variable: '#f8f8f2',
      type: '#66d9ef',
      punctuation: '#f8f8f2'
    }
  },
  {
    id: 'wechat_atom_one_dark',
    label: 'Atom One Dark',
    panelBg: '#282c34',
    panelBorder: '#3a404a',
    barBg: '#323842',
    barBorder: '#3a404a',
    barText: '#abb2bf',
    codeText: '#abb2bf',
    token: {
      comment: '#5c6370',
      string: '#98c379',
      number: '#d19a66',
      keyword: '#c678dd',
      title: '#61afef',
      builtin: '#56b6c2',
      attr: '#e06c75',
      variable: '#abb2bf',
      type: '#e5c07b',
      punctuation: '#abb2bf'
    }
  },
  {
    id: 'wechat_atom_one_light',
    label: 'Atom One Light',
    panelBg: '#fafafa',
    panelBorder: '#e5e7eb',
    barBg: '#f3f4f6',
    barBorder: '#e5e7eb',
    barText: '#4b5563',
    codeText: '#111827',
    token: {
      comment: '#9ca3af',
      string: '#15803d',
      number: '#c2410c',
      keyword: '#7c3aed',
      title: '#2563eb',
      builtin: '#0e7490',
      attr: '#be123c',
      variable: '#111827',
      type: '#0369a1',
      punctuation: '#111827'
    }
  },
  {
    id: 'wechat_theme',
    label: '微信代码主题',
    panelBg: '#f6ffed',
    panelBorder: '#b7eb8f',
    barBg: '#f0f9e8',
    barBorder: '#b7eb8f',
    barText: '#3f6600',
    codeText: '#274d00',
    token: {
      comment: '#8c8c8c',
      string: '#237804',
      number: '#ad6800',
      keyword: '#531dab',
      title: '#1765ad',
      builtin: '#08979c',
      attr: '#cf1322',
      variable: '#274d00',
      type: '#096dd9',
      punctuation: '#274d00'
    }
  }
])

const TOUTIAO_CODE_THEME_PRESET_LIST = Object.freeze([
  {
    id: 'atom-one-dark',
    label: 'atom-one-dark',
    panelBg: '#282c34',
    panelBorder: '#3a404a',
    barBg: '#323842',
    barBorder: '#3a404a',
    barText: '#abb2bf',
    codeText: '#abb2bf',
    token: {
      comment: '#5c6370',
      string: '#98c379',
      number: '#d19a66',
      keyword: '#c678dd',
      title: '#61afef',
      builtin: '#56b6c2',
      attr: '#e06c75',
      variable: '#abb2bf',
      type: '#e5c07b',
      punctuation: '#abb2bf'
    }
  },
  {
    id: 'atom-one-light',
    label: 'atom-one-light',
    panelBg: '#fafafa',
    panelBorder: '#e5e7eb',
    barBg: '#f3f4f6',
    barBorder: '#e5e7eb',
    barText: '#4b5563',
    codeText: '#111827',
    token: {
      comment: '#9ca3af',
      string: '#15803d',
      number: '#c2410c',
      keyword: '#7c3aed',
      title: '#2563eb',
      builtin: '#0e7490',
      attr: '#be123c',
      variable: '#111827',
      type: '#0369a1',
      punctuation: '#111827'
    }
  },
  {
    id: 'dracula',
    label: 'dracula',
    panelBg: '#282a36',
    panelBorder: '#44475a',
    barBg: '#343746',
    barBorder: '#44475a',
    barText: '#f8f8f2',
    codeText: '#f8f8f2',
    token: {
      comment: '#6272a4',
      string: '#f1fa8c',
      number: '#bd93f9',
      keyword: '#ff79c6',
      title: '#50fa7b',
      builtin: '#8be9fd',
      attr: '#ffb86c',
      variable: '#f8f8f2',
      type: '#8be9fd',
      punctuation: '#f8f8f2'
    }
  },
  {
    id: 'github-dark',
    label: 'github-dark',
    panelBg: '#0d1117',
    panelBorder: '#30363d',
    barBg: '#161b22',
    barBorder: '#30363d',
    barText: '#9da7b3',
    codeText: '#c9d1d9',
    token: {
      comment: '#8b949e',
      string: '#a5d6ff',
      number: '#79c0ff',
      keyword: '#ff7b72',
      title: '#d2a8ff',
      builtin: '#ffa657',
      attr: '#7ee787',
      variable: '#c9d1d9',
      type: '#f2cc60',
      punctuation: '#c9d1d9'
    }
  },
  {
    id: 'github',
    label: 'github',
    panelBg: '#ffffff',
    panelBorder: '#e5e7eb',
    barBg: '#f6f8fa',
    barBorder: '#e5e7eb',
    barText: '#6b7280',
    codeText: '#24292f',
    token: {
      comment: '#6a737d',
      string: '#032f62',
      number: '#005cc5',
      keyword: '#d73a49',
      title: '#6f42c1',
      builtin: '#e36209',
      attr: '#22863a',
      variable: '#24292f',
      type: '#005cc5',
      punctuation: '#24292f'
    }
  },
  {
    id: 'monokai',
    label: 'monokai',
    panelBg: '#272822',
    panelBorder: '#3f3f33',
    barBg: '#2f3028',
    barBorder: '#3f3f33',
    barText: '#d4d4d4',
    codeText: '#f8f8f2',
    token: {
      comment: '#75715e',
      string: '#e6db74',
      number: '#ae81ff',
      keyword: '#f92672',
      title: '#a6e22e',
      builtin: '#66d9ef',
      attr: '#fd971f',
      variable: '#f8f8f2',
      type: '#66d9ef',
      punctuation: '#f8f8f2'
    }
  },
  {
    id: 'solarized-dark',
    label: 'solarized-dark',
    panelBg: '#002b36',
    panelBorder: '#0b3e4b',
    barBg: '#073642',
    barBorder: '#0b3e4b',
    barText: '#93a1a1',
    codeText: '#93a1a1',
    token: {
      comment: '#586e75',
      string: '#2aa198',
      number: '#d33682',
      keyword: '#859900',
      title: '#268bd2',
      builtin: '#cb4b16',
      attr: '#b58900',
      variable: '#93a1a1',
      type: '#6c71c4',
      punctuation: '#93a1a1'
    }
  },
  {
    id: 'solarized-light',
    label: 'solarized-light',
    panelBg: '#fdf6e3',
    panelBorder: '#eee8d5',
    barBg: '#f5efdc',
    barBorder: '#eee8d5',
    barText: '#657b83',
    codeText: '#657b83',
    token: {
      comment: '#93a1a1',
      string: '#2aa198',
      number: '#d33682',
      keyword: '#859900',
      title: '#268bd2',
      builtin: '#cb4b16',
      attr: '#b58900',
      variable: '#657b83',
      type: '#6c71c4',
      punctuation: '#657b83'
    }
  },
  {
    id: 'xcode',
    label: 'xcode',
    panelBg: '#f8fafc',
    panelBorder: '#dce3ed',
    barBg: '#eef2f7',
    barBorder: '#dce3ed',
    barText: '#4b5563',
    codeText: '#1f2937',
    token: {
      comment: '#6b7280',
      string: '#047857',
      number: '#2563eb',
      keyword: '#be123c',
      title: '#1d4ed8',
      builtin: '#0284c7',
      attr: '#b45309',
      variable: '#1f2937',
      type: '#7c3aed',
      punctuation: '#1f2937'
    }
  }
])

const TOUTIAO_STYLE_PRESET_MAP = Object.freeze(Object.fromEntries(TOUTIAO_STYLE_PRESET_LIST.map((item) => [item.id, item])))
const WECHAT_LAYOUT_PRESET_MAP = Object.freeze(Object.fromEntries(WECHAT_LAYOUT_PRESET_LIST.map((item) => [item.id, item])))
const WECHAT_CODE_THEME_PRESET_MAP = Object.freeze(Object.fromEntries(WECHAT_CODE_THEME_PRESET_LIST.map((item) => [item.id, item])))
const TOUTIAO_CODE_THEME_PRESET_MAP = Object.freeze(
  Object.fromEntries(TOUTIAO_CODE_THEME_PRESET_LIST.map((item) => [item.id, item]))
)

export const TOUTIAO_EXPORT_STYLE_OPTIONS = Object.freeze(TOUTIAO_STYLE_PRESET_LIST.map(({ id, label }) => ({ id, label })))
export const WECHAT_EXPORT_STYLE_OPTIONS = Object.freeze(WECHAT_LAYOUT_PRESET_LIST.map(({ id, label }) => ({ id, label })))
export const WECHAT_EXPORT_CODE_THEME_OPTIONS = Object.freeze(
  WECHAT_CODE_THEME_PRESET_LIST.map(({ id, label }) => ({ id, label }))
)
export const TOUTIAO_CODE_THEME_OPTIONS = Object.freeze(
  TOUTIAO_CODE_THEME_PRESET_LIST.map(({ id, label }) => ({ id, label }))
)

const TOUTIAO_EXPORT_CSS = `#wenyan { line-height: 1.75; font-size: 16px; color: var(--tt-text, #1f2937); }
#wenyan * { box-sizing: border-box; }
#wenyan h1, #wenyan h2, #wenyan h3, #wenyan h4, #wenyan h5, #wenyan h6, #wenyan p { margin: 1em 0px; }
#wenyan h1, #wenyan h2, #wenyan h3, #wenyan h4, #wenyan h5, #wenyan h6 { color: var(--tt-heading, #111827); font-size: 17px; line-height: 30px; margin-top: 20px; margin-bottom: 12px; position: relative; }
#wenyan h1::before, #wenyan h2::before, #wenyan h3::before, #wenyan h4::before, #wenyan h5::before, #wenyan h6::before { content: ""; display: inline-block; vertical-align: -2px; width: 6px; height: 20px; margin-right: 8px; border-radius: 999px; background: var(--tt-accent, #ff403a); }
#wenyan > ul, #wenyan > ol { padding-left: 1rem; }
#wenyan ul, #wenyan ol { margin-left: 1rem; font-size: 0.9rem; }
#wenyan ul { list-style-type: disc; }
#wenyan ul ul { list-style-type: circle; }
#wenyan ol { list-style-type: decimal; }
#wenyan img { max-width: 100%; height: auto; margin: 0px auto; display: block; }
#wenyan table { margin-left: auto; margin-right: auto; border-collapse: collapse; table-layout: fixed; overflow: auto; border-spacing: 0px; font-size: 1em; overflow-wrap: break-word; word-break: break-all; }
#wenyan table td, #wenyan table th { height: 40px; padding: 9px 12px; line-height: 22px; min-width: 88px; border: 1px solid var(--tt-table-border, #d8d8d8); vertical-align: top; }
#wenyan blockquote { margin: 0px 0px 20px; padding: 0px 16px; position: relative; color: var(--tt-quote-text, #999999); text-align: justify; }
#wenyan blockquote::before { content: " "; left: 0px; position: absolute; width: 2px; height: 100%; background: var(--tt-quote-bar, #f2f2f2); }
#wenyan p code { color: var(--tt-inline-code, #1e6bb8); }
#wenyan pre { border-radius: 3px; border: 1px solid var(--tt-code-border, #e8e8e8); background: var(--tt-code-bg, #ffffff); line-height: 2; margin: 1em 0.5em; padding: 0.5em; font-size: 12px; }
#wenyan pre code { display: block; overflow-x: auto; margin: 0.5em; padding: 0px; }
#wenyan hr { width: 100%; height: 1px; background-color: var(--tt-divider, #e8e8e8); border-width: medium; border-style: none; border-color: currentcolor; border-image: none; margin: 20px 0px; }
#wenyan a { overflow-wrap: break-word; color: var(--tt-link, #0069c2); }
#wenyan .footnote { color: var(--tt-link, #0069c2); }
#wenyan #footnotes p { display: flex; margin: 0px; font-size: 0.9em; }
#wenyan .footnote-num { display: inline; width: 10%; }
#wenyan .footnote-txt { display: inline; width: 90%; overflow-wrap: break-word; word-break: break-all; }`

function resolveToutiaoStylePreset(styleId) {
  return TOUTIAO_STYLE_PRESET_MAP[styleId] || TOUTIAO_STYLE_PRESET_MAP[DEFAULT_TOUTIAO_EXPORT_STYLE_ID]
}

function resolveWechatLayoutPreset(styleId) {
  return WECHAT_LAYOUT_PRESET_MAP[styleId] || WECHAT_LAYOUT_PRESET_MAP[DEFAULT_WECHAT_EXPORT_STYLE_ID]
}

function resolveWechatCodeThemePreset(themeId) {
  return WECHAT_CODE_THEME_PRESET_MAP[themeId] || WECHAT_CODE_THEME_PRESET_MAP[DEFAULT_WECHAT_CODE_THEME_ID]
}

function resolveToutiaoCodeThemePreset(themeId) {
  return TOUTIAO_CODE_THEME_PRESET_MAP[themeId] || TOUTIAO_CODE_THEME_PRESET_MAP.github
}

function clampNumber(value, min, max, fallback) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return fallback
  return Math.min(max, Math.max(min, numeric))
}

function normalizeHexColor(value) {
  const hex = String(value || '').trim()
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : ''
}

function hexToRgb(hex) {
  const normalized = normalizeHexColor(hex)
  if (!normalized) return null
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16)
  }
}

function withAlpha(hex, alpha, fallback) {
  const rgb = hexToRgb(hex)
  if (!rgb) return fallback
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
}

function resolveExportFontStack(fontId, fallback = "-apple-system,BlinkMacSystemFont,'PingFang SC','Helvetica Neue','Microsoft YaHei',Arial,sans-serif") {
  const stacks = {
    default: fallback,
    follow: fallback,
    sans: "-apple-system,BlinkMacSystemFont,'PingFang SC','Helvetica Neue','Microsoft YaHei',Arial,sans-serif",
    serif: "'Noto Serif SC','Songti SC','STSong','SimSun',serif",
    mono: "ui-monospace,'SF Mono','JetBrains Mono',Menlo,Consolas,monospace"
  }
  return stacks[fontId] || fallback
}

function resolveToutiaoParagraphPreset(optionId, fallback) {
  const presets = {
    small: 0,
    normal: fallback,
    large: fallback * 1.6,
    xlarge: fallback * 2.2
  }
  return presets[optionId] ?? fallback
}

function normalizeToutiaoExportOptions(options = {}) {
  const mergedParagraph = {
    ...DEFAULT_TOUTIAO_PARAGRAPH_STYLE,
    ...(options.toutiaoParagraph || {})
  }
  const mergedCode = {
    ...DEFAULT_TOUTIAO_CODE_STYLE,
    ...(options.toutiaoCode || {})
  }

  return {
    styleId: options.styleId || DEFAULT_TOUTIAO_EXPORT_STYLE_ID,
    toutiaoParagraph: {
      followTheme: Boolean(mergedParagraph.followTheme),
      fontSize: clampNumber(mergedParagraph.fontSize, 12, 18, DEFAULT_TOUTIAO_PARAGRAPH_STYLE.fontSize),
      fontFamily: mergedParagraph.fontFamily || DEFAULT_TOUTIAO_PARAGRAPH_STYLE.fontFamily,
      fontWeight: mergedParagraph.fontWeight || DEFAULT_TOUTIAO_PARAGRAPH_STYLE.fontWeight,
      letterSpacing: mergedParagraph.letterSpacing || DEFAULT_TOUTIAO_PARAGRAPH_STYLE.letterSpacing,
      lineHeight: mergedParagraph.lineHeight || DEFAULT_TOUTIAO_PARAGRAPH_STYLE.lineHeight,
      paragraphSpacing: mergedParagraph.paragraphSpacing || DEFAULT_TOUTIAO_PARAGRAPH_STYLE.paragraphSpacing
    },
    toutiaoCode: {
      followTheme: Boolean(mergedCode.followTheme),
      macStyle: Boolean(mergedCode.macStyle),
      fontSize: clampNumber(mergedCode.fontSize, 12, 16, DEFAULT_TOUTIAO_CODE_STYLE.fontSize),
      highlightTheme: mergedCode.highlightTheme || DEFAULT_TOUTIAO_CODE_STYLE.highlightTheme
    }
  }
}

function normalizeWechatExportOptions(options = {}) {
  const mergedFeatures = {
    ...DEFAULT_WECHAT_FEATURES,
    ...(options.wechatFeatures || {})
  }
  const mergedTypography = {
    ...DEFAULT_WECHAT_TYPO,
    ...(options.wechatTypography || {})
  }

  return {
    styleId: options.styleId || DEFAULT_WECHAT_EXPORT_STYLE_ID,
    codeThemeId: options.codeThemeId || DEFAULT_WECHAT_CODE_THEME_ID,
    wechatFeatures: {
      headingNumbering: Boolean(mergedFeatures.headingNumbering),
      headingCenter: Boolean(mergedFeatures.headingCenter),
      linkAsFootnote: Boolean(mergedFeatures.linkAsFootnote),
      macCodeBlock: Boolean(mergedFeatures.macCodeBlock),
      codeLineNumbers: Boolean(mergedFeatures.codeLineNumbers),
      codeHorizontalScroll: Boolean(mergedFeatures.codeHorizontalScroll)
    },
    wechatTypography: {
      themeColor: normalizeHexColor(mergedTypography.themeColor),
      bodyFont: mergedTypography.bodyFont || DEFAULT_WECHAT_TYPO.bodyFont,
      headingFont: mergedTypography.headingFont || DEFAULT_WECHAT_TYPO.headingFont,
      quoteFont: mergedTypography.quoteFont || DEFAULT_WECHAT_TYPO.quoteFont,
      bodyFontSize: clampNumber(mergedTypography.bodyFontSize, 12, 22, DEFAULT_WECHAT_TYPO.bodyFontSize),
      lineHeight: clampNumber(mergedTypography.lineHeight, 1.4, 2.3, DEFAULT_WECHAT_TYPO.lineHeight),
      paragraphSpacing: clampNumber(
        mergedTypography.paragraphSpacing,
        0,
        48,
        DEFAULT_WECHAT_TYPO.paragraphSpacing
      ),
      sidePadding: clampNumber(mergedTypography.sidePadding, 0, 48, DEFAULT_WECHAT_TYPO.sidePadding),
      letterSpacing: clampNumber(mergedTypography.letterSpacing, 0, 2, DEFAULT_WECHAT_TYPO.letterSpacing),
      paragraphIndent: Boolean(mergedTypography.paragraphIndent),
      tableFontSize: clampNumber(mergedTypography.tableFontSize, 12, 20, DEFAULT_WECHAT_TYPO.tableFontSize),
      codeFontSize: clampNumber(mergedTypography.codeFontSize, 11, 20, DEFAULT_WECHAT_TYPO.codeFontSize),
      codeLineHeight: clampNumber(mergedTypography.codeLineHeight, 1.2, 2.4, DEFAULT_WECHAT_TYPO.codeLineHeight)
    }
  }
}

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
    normal: 500,
    bold: 700
  }
  const letterSpacingMap = {
    small: '0px',
    normal: '0.3px',
    large: '0.6px',
    xlarge: '1px'
  }
  const lineHeightMap = {
    small: 1.6,
    normal: 1.75,
    large: 1.95,
    xlarge: 2.1
  }

  const paragraphMarginBottom = resolveToutiaoParagraphPreset(paragraphOptions.paragraphSpacing, 1)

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

export function resolveToutiaoPreviewTheme(options = {}) {
  const normalizedOptions = normalizeToutiaoExportOptions(options)
  const preset = resolveToutiaoStylePreset(normalizedOptions.styleId)
  const codeTheme = resolveToutiaoCodeThemePreset(normalizedOptions.toutiaoCode.highlightTheme)

  const fontWeightMap = {
    light: 400,
    normal: 500,
    bold: 700
  }
  const letterSpacingMap = {
    small: 0,
    normal: 0.3,
    large: 0.6,
    xlarge: 1
  }
  const lineHeightMap = {
    small: 1.6,
    normal: 1.75,
    large: 1.95,
    xlarge: 2.1
  }

  return {
    styleId: normalizedOptions.styleId,
    vars: { ...preset.vars },
    paragraph: {
      ...normalizedOptions.toutiaoParagraph,
      fontStack: resolveExportFontStack(normalizedOptions.toutiaoParagraph.fontFamily),
      fontWeight: fontWeightMap[normalizedOptions.toutiaoParagraph.fontWeight] || fontWeightMap.normal,
      letterSpacingPx:
        letterSpacingMap[normalizedOptions.toutiaoParagraph.letterSpacing] ?? letterSpacingMap.normal,
      lineHeight:
        lineHeightMap[normalizedOptions.toutiaoParagraph.lineHeight] || lineHeightMap.normal,
      paragraphSpacingEm: resolveToutiaoParagraphPreset(
        normalizedOptions.toutiaoParagraph.paragraphSpacing,
        1
      )
    },
    code: {
      ...normalizedOptions.toutiaoCode,
      theme: codeTheme
    }
  }
}

function buildWechatStyles(styleId, features, typography) {
  const { palette: basePalette } = resolveWechatLayoutPreset(styleId)
  const accent = typography.themeColor || basePalette.accent
  const accentStrong = typography.themeColor || basePalette.accentStrong
  const border = typography.themeColor
    ? withAlpha(accent, 0.28, basePalette.border)
    : basePalette.border
  const surface = typography.themeColor
    ? withAlpha(accent, 0.08, basePalette.surface)
    : basePalette.surface
  const tableStripe = typography.themeColor
    ? withAlpha(accent, 0.06, basePalette.tableStripe)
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
    border,
    surface,
    tableStripe
  }

  return {
    root: `max-width:100%;margin:0;padding:0 ${typography.sidePadding}px;font-family:${bodyFont};color:${palette.text};background-color:#ffffff;font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};text-align:left;word-break:break-word;overflow-wrap:break-word;letter-spacing:${typography.letterSpacing}px;`,
    h1: `margin:26px 0 20px;padding:0 0 12px;font-size:21px;font-weight:700;line-height:1.5;color:${palette.heading};border-bottom:2px solid ${palette.accent};text-align:${headingAlign};letter-spacing:.4px;font-family:${headingFont};`,
    h2: `margin:30px 0 16px;font-size:18px;font-weight:700;line-height:1.5;color:${palette.heading};letter-spacing:.4px;word-break:break-word;overflow-wrap:break-word;padding:0 0 9px;text-align:${headingAlign};border-bottom:1px solid ${palette.border};font-family:${headingFont};`,
    h2Badge: `display:inline-block;margin-right:9px;padding:2px 8px;font-size:12px;font-weight:700;line-height:1.45;color:#ffffff;background-color:${palette.accent};border-radius:999px;vertical-align:1px;letter-spacing:.4px;`,
    h3: `margin:22px 0 10px;padding-left:10px;font-size:16px;font-weight:700;line-height:1.5;color:${palette.heading};border-left:3px solid ${palette.accent};text-align:${headingAlign};letter-spacing:.3px;font-family:${headingFont};`,
    h4: `margin:18px 0 8px;font-size:15px;font-weight:700;line-height:1.55;color:${palette.heading};text-align:${headingAlign};letter-spacing:.3px;font-family:${headingFont};`,
    paragraph: `margin:0 0 ${typography.paragraphSpacing}px;font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};color:${palette.text};text-align:justify;letter-spacing:${typography.letterSpacing}px;word-break:break-word;overflow-wrap:break-word;text-indent:${paragraphIndent};`,
    paragraphCompact: `margin:0;font-size:${Math.max(13, typography.bodyFontSize - 1)}px;line-height:${typography.lineHeight};color:${palette.text};text-align:left;letter-spacing:${Math.max(0.1, typography.letterSpacing - 0.1)}px;font-family:${quoteFont};`,
    blockquote: `margin:20px 0;padding:14px 17px;background-color:${palette.surface};border:1px solid ${palette.border};border-left:4px solid ${palette.accent};border-radius:8px;color:${palette.text};font-size:${Math.max(13, typography.bodyFontSize - 1)}px;line-height:${typography.lineHeight};text-align:left;font-family:${quoteFont};`,
    list: `margin:0 0 ${typography.paragraphSpacing}px;padding-left:22px;color:${palette.text};text-align:left;`,
    listItem: `margin:6px 0;font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};color:${palette.text};text-align:left;letter-spacing:${Math.max(0.1, typography.letterSpacing - 0.1)}px;`,
    taskList: `margin:0 0 ${typography.paragraphSpacing}px;padding-left:4px;color:${palette.text};text-align:left;list-style:none;`,
    taskItem: `margin:6px 0;font-size:${typography.bodyFontSize}px;line-height:${typography.lineHeight};color:${palette.text};text-align:left;letter-spacing:${Math.max(0.1, typography.letterSpacing - 0.1)}px;list-style:none;`,
    taskChecked: `color:${palette.accent};margin-right:6px;`,
    taskUnchecked: `color:${palette.taskUnchecked};margin-right:6px;`,
    strong: `font-weight:700;color:${palette.accentStrong};`,
    emphasis: `font-style:italic;color:${palette.text};`,
    deletion: `text-decoration:line-through;color:${palette.mutedText};`,
    inlineCode: `font-size:${Math.max(12, typography.codeFontSize - 0.5)}px;line-height:1.6;color:${palette.accentStrong};background-color:${palette.surface};border:1px solid ${palette.border};padding:2px 6px;margin:0 2px;border-radius:5px;word-break:break-word;`,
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
    codePanel: `margin:18px 0;width:100%;box-sizing:border-box;background-color:${theme.panelBg};border-radius:9px;overflow-x:auto;border:1px solid ${theme.panelBorder};text-align:left;`,
    codeBar: `display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background-color:${theme.barBg};border-bottom:1px solid ${theme.barBorder};font-size:12px;line-height:1.5;color:${theme.barText};text-align:left;`,
    codeDots: 'display:inline-flex;align-items:center;gap:6px;',
    codeDotRed: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#ff5f57;',
    codeDotYellow: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#febc2e;',
    codeDotGreen: 'display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#28c840;',
    codeLang: 'font-size:11px;letter-spacing:1px;text-transform:uppercase;',
    codeContent: `display:block;margin:0;padding:14px 16px;overflow-x:auto;font-size:${typography.codeFontSize}px;line-height:${typography.codeLineHeight};color:${theme.codeText};text-align:left;white-space:${wrapMode};word-break:${wordBreak};overflow-wrap:${overflowWrap};`,
    codePlainWrap: `margin:18px 0;padding:14px 16px;background-color:${theme.panelBg};border:1px solid ${theme.panelBorder};border-radius:9px;overflow-x:auto;`,
    codePlainContent: `display:block;margin:0;color:${theme.codeText};font-size:${typography.codeFontSize}px;line-height:${typography.codeLineHeight};white-space:${wrapMode};word-break:${wordBreak};overflow-wrap:${overflowWrap};`,
    codeLineWrap: `display:grid;grid-template-columns:auto 1fr;column-gap:12px;white-space:pre;`,
    codeLineNo: `display:inline-block;min-width:24px;padding-right:4px;text-align:right;color:${withAlpha(theme.codeText, 0.45, theme.codeText)};user-select:none;`,
    codeLineBody: 'display:inline-block;white-space:pre;',
    codeToken: theme.token
  }
}

export function resolveWechatPreviewTheme(options = {}) {
  const normalizedOptions = normalizeWechatExportOptions(options)
  const { palette: basePalette } = resolveWechatLayoutPreset(normalizedOptions.styleId)
  const accent = normalizedOptions.wechatTypography.themeColor || basePalette.accent
  const accentStrong = normalizedOptions.wechatTypography.themeColor || basePalette.accentStrong
  const border = normalizedOptions.wechatTypography.themeColor
    ? withAlpha(accent, 0.28, basePalette.border)
    : basePalette.border
  const surface = normalizedOptions.wechatTypography.themeColor
    ? withAlpha(accent, 0.08, basePalette.surface)
    : basePalette.surface
  const tableStripe = normalizedOptions.wechatTypography.themeColor
    ? withAlpha(accent, 0.06, basePalette.tableStripe)
    : basePalette.tableStripe
  const bodyFont = resolveExportFontStack(normalizedOptions.wechatTypography.bodyFont)
  const headingFont = resolveExportFontStack(normalizedOptions.wechatTypography.headingFont, bodyFont)
  const quoteFont = resolveExportFontStack(normalizedOptions.wechatTypography.quoteFont, bodyFont)
  const codeTheme = resolveWechatCodeThemePreset(normalizedOptions.codeThemeId)

  return {
    styleId: normalizedOptions.styleId,
    codeThemeId: normalizedOptions.codeThemeId,
    features: { ...normalizedOptions.wechatFeatures },
    typography: {
      ...normalizedOptions.wechatTypography,
      bodyFont,
      headingFont,
      quoteFont
    },
    palette: {
      ...basePalette,
      accent,
      accentStrong,
      border,
      surface,
      tableStripe
    },
    codeTheme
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

function getWechatCodeTokenStyle(className = '', tokenTheme) {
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

function inlineWechatCodeTokens(highlighted, doc, tokenTheme) {
  const holder = doc.createElement('div')
  holder.innerHTML = highlighted

  holder.querySelectorAll('*').forEach((element) => {
    const style = getWechatCodeTokenStyle(element.className, tokenTheme)
    if (style) element.setAttribute('style', style)
    element.removeAttribute('class')
  })

  return holder.innerHTML
}

async function highlightCodeForWechat(codeText, language, doc, tokenTheme) {
  const hljs = await getHighlightJs()
  const normalized = normalizeCodeText(codeText)

  if (!normalized.trim()) return ''

  try {
    if (language && hljs.getLanguage(language)) {
      const highlighted = hljs.highlight(normalized, {
        language,
        ignoreIllegals: true
      }).value
      return inlineWechatCodeTokens(highlighted, doc, tokenTheme)
    }

    const highlighted = hljs.highlightAuto(normalized).value
    return inlineWechatCodeTokens(highlighted, doc, tokenTheme)
  } catch {
    return escapeHtml(normalized)
  }
}

async function buildLineNumberCodeHtml(source, language, doc, tokenTheme, codeThemeStyles) {
  const lines = normalizeCodeText(source).split('\n')
  if (!lines.length) lines.push('')

  const rows = await Promise.all(
    lines.map(async (line, index) => {
      const highlighted = await highlightCodeForWechat(line || ' ', language, doc, tokenTheme)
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
  const theme = resolveToutiaoCodeThemePreset(codeOptions.highlightTheme)
  const blocks = [...root.querySelectorAll('pre')]

  for (const pre of blocks) {
    const code = pre.querySelector('code') || pre
    const language = getCodeLanguage(code)
    const source = code.textContent || ''
    const highlighted = await highlightCodeForWechat(source, language, doc, theme.token)

    const normalizedSource = normalizeCodeText(source)
    const bodyContent = highlighted || escapeHtml(normalizedSource)

    if (!codeOptions.macStyle) {
      setInlineStyle(
        pre,
        `margin:1em 0.5em;padding:0.8em 1em;border-radius:8px;border:1px solid ${theme.panelBorder};background:${theme.panelBg};overflow-x:auto;`
      )
      setInlineStyle(
        code,
        `display:block;margin:0;padding:0;font-size:${codeOptions.fontSize}px;line-height:1.75;color:${theme.codeText};white-space:pre-wrap;word-break:break-word;overflow-wrap:break-word;`
      )
      code.innerHTML = bodyContent
      continue
    }

    const panel = doc.createElement('section')
    setInlineStyle(
      panel,
      `margin:1em 0.5em;border-radius:8px;border:1px solid ${theme.panelBorder};background:${theme.panelBg};overflow:hidden;`
    )

    const titleBar = doc.createElement('section')
    setInlineStyle(
      titleBar,
      `display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:${theme.barBg};border-bottom:1px solid ${theme.barBorder};font-size:11px;color:${theme.barText};`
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
    setInlineStyle(lang, 'text-transform:uppercase;letter-spacing:0.8px;')
    lang.textContent = language || 'text'

    titleBar.append(dots, lang)

    const body = doc.createElement('code')
    setInlineStyle(
      body,
      `display:block;padding:12px 14px;font-size:${codeOptions.fontSize}px;line-height:1.75;color:${theme.codeText};white-space:pre-wrap;word-break:break-word;overflow-wrap:break-word;overflow-x:auto;`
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
      : await highlightCodeForWechat(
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
    panel.dataset.moxieWechatCode = '1'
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
    body.dataset.moxieWechatCodeBody = '1'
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
  const documentNode = parser.parseFromString(`<section data-moxie-root="1">${html}</section>`, 'text/html')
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
    if (node.dataset.moxieWechatCodeBody === '1') return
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
    background: var(--tt-page-bg, #fafafa);
    color: var(--tt-text, #1f2937);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  }
  main {
    max-width: 860px;
    margin: 0 auto;
    padding: 40px 24px 22vh;
  }
  #wenyan {
    background: var(--tt-card-bg, #ffffff);
    padding: 32px 28px;
    border-radius: 8px;
  }
  ${TOUTIAO_EXPORT_CSS}
  ${toutiaoTypographyCss}
  pre { background: var(--tt-code-bg, #ffffff); }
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
