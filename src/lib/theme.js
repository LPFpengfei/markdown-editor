/**
 * 主题系统：预设、自定义颜色、排版与 CSS 变量注入。
 * 行为对齐 mdeditor.cn 的 bundles 实现，存储键为 `moxie:theme`。
 */

export const THEME_STORAGE_KEY = 'moxie:theme'
export const THEME_STYLE_ID = 'moxie-theme-override'

export const FONT_STACKS = [
  {
    id: 'serif',
    name: '衬线（宋体）',
    stack: "Georgia, 'Times New Roman', 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', serif"
  },
  {
    id: 'sans',
    name: '无衬线（黑体）',
    stack:
      "'Open Sans', 'Clear Sans', 'Helvetica Neue', Helvetica, Arial, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Segoe UI Emoji', 'SF Pro', sans-serif"
  },
  {
    id: 'kai',
    name: '楷体',
    stack: "'Kaiti SC', 'STKaiti', 'KaiTi', 'Noto Serif SC', serif"
  },
  {
    id: 'mono',
    name: '等宽',
    stack: "ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace"
  }
]

export const THEME_PRESETS = [
  {
    id: 'ink',
    name: '纸墨',
    description: '默认。白纸黑字，零干扰',
    light: {
      background: '#fafafa',
      foreground: '#0a0a0a',
      mutedText: '#666666',
      line: '#e5e5e5',
      surface: '#ffffff',
      accent: '#0a0a0a'
    },
    dark: {
      background: '#0a0a0a',
      foreground: '#ededed',
      mutedText: '#9a9a9a',
      line: '#2b2b2b',
      surface: '#141414',
      accent: '#ededed'
    }
  },
  {
    id: 'sepia',
    name: '暖纸',
    description: '旧书页般的暖调，适合长读',
    light: {
      background: '#f7f1e6',
      foreground: '#3a3128',
      mutedText: '#8a7c68',
      line: '#e3d9c8',
      surface: '#fffdf7',
      accent: '#3a3128'
    },
    dark: {
      background: '#1d1812',
      foreground: '#e9dfd0',
      mutedText: '#9c8f7c',
      line: '#3a3226',
      surface: '#262016',
      accent: '#e9dfd0'
    }
  },
  {
    id: 'sage',
    name: '青野',
    description: '低饱和护眼绿，缓解视疲劳',
    light: {
      background: '#e6f0e3',
      foreground: '#25361f',
      mutedText: '#647a5f',
      line: '#c4d6bf',
      surface: '#f4f8f1',
      accent: '#25361f'
    },
    dark: {
      background: '#131a12',
      foreground: '#dbe7d8',
      mutedText: '#7f9380',
      line: '#2b3a2a',
      surface: '#1a2419',
      accent: '#dbe7d8'
    }
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'GitHub 经典配色，蓝色链接与清爽边框',
    light: {
      background: '#ffffff',
      foreground: '#1f2328',
      mutedText: '#59636e',
      line: '#d1d9e0',
      surface: '#f6f8fa',
      accent: '#0969da'
    },
    dark: {
      background: '#0d1117',
      foreground: '#e6edf3',
      mutedText: '#9198a1',
      line: '#3d444d',
      surface: '#161b22',
      accent: '#4493f8'
    }
  }
]

export const DEFAULT_TYPO = {
  titleFont: 'serif',
  bodyFont: 'sans',
  fontSize: 16,
  lineHeight: 1.8,
  contentWidth: 860
}

export const DEFAULT_TOUTIAO_PARAGRAPH_STYLE = {
  followTheme: true,
  fontSize: 16,
  fontFamily: 'sans',
  fontWeight: 'normal',
  letterSpacing: 'normal',
  lineHeight: 'normal',
  paragraphSpacing: 'normal'
}

export const DEFAULT_TOUTIAO_CODE_STYLE = {
  followTheme: true,
  macStyle: true,
  fontSize: 13,
  highlightTheme: 'github'
}

export const DEFAULT_WECHAT_FEATURES = {
  headingNumbering: true,
  headingCenter: false,
  linkAsFootnote: true,
  macCodeBlock: true,
  codeLineNumbers: false,
  codeHorizontalScroll: false
}

export const DEFAULT_WECHAT_TYPO = {
  themeColor: '',
  bodyFont: 'default',
  headingFont: 'follow',
  quoteFont: 'follow',
  bodyFontSize: 15,
  lineHeight: 1.85,
  paragraphSpacing: 16,
  sidePadding: 4,
  letterSpacing: 0.4,
  paragraphIndent: false,
  tableFontSize: 13.5,
  codeFontSize: 13,
  codeLineHeight: 1.65
}

export function createDefaultExportStyle() {
  return {
    activeStyleType: 'normal',
    stageViewport: 'desktop',
    platformDarkPaper: false,
    toutiaoStyleId: 'toutiao_default',
    toutiaoParagraph: { ...DEFAULT_TOUTIAO_PARAGRAPH_STYLE },
    toutiaoCode: { ...DEFAULT_TOUTIAO_CODE_STYLE },
    wechatStyleId: 'wechat_default',
    wechatCodeThemeId: 'wechat_mac_dark',
    wechatFeatures: { ...DEFAULT_WECHAT_FEATURES },
    wechatTypography: { ...DEFAULT_WECHAT_TYPO },
    previewDevice: 'web'
  }
}

export const DEFAULT_EXPORT_STYLE = createDefaultExportStyle()

export function normalizeExportStyle(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const merged = {
    ...createDefaultExportStyle(),
    ...source,
    toutiaoParagraph: {
      ...DEFAULT_TOUTIAO_PARAGRAPH_STYLE,
      ...(source.toutiaoParagraph || {})
    },
    toutiaoCode: {
      ...DEFAULT_TOUTIAO_CODE_STYLE,
      ...(source.toutiaoCode || {})
    },
    wechatFeatures: {
      ...DEFAULT_WECHAT_FEATURES,
      ...(source.wechatFeatures || {})
    },
    wechatTypography: {
      ...DEFAULT_WECHAT_TYPO,
      ...(source.wechatTypography || {})
    }
  }

  if (!['normal', 'toutiao', 'wechat'].includes(merged.activeStyleType)) {
    merged.activeStyleType = 'normal'
  }

  if (!['desktop', 'mobile'].includes(merged.stageViewport)) {
    merged.stageViewport = 'desktop'
  }

  merged.platformDarkPaper = Boolean(merged.platformDarkPaper)

  if (!['web', 'mobile'].includes(merged.previewDevice)) {
    merged.previewDevice = 'web'
  }

  return merged
}

export const DEFAULT_THEME = {
  presetId: 'ink',
  custom: { light: {}, dark: {} },
  typo: { ...DEFAULT_TYPO },
  exportStyle: createDefaultExportStyle()
}

export const COLOR_FIELDS = [
  { key: 'background', label: '背景' },
  { key: 'foreground', label: '正文' },
  { key: 'mutedText', label: '次要文字' },
  { key: 'line', label: '分隔线' },
  { key: 'surface', label: '浮层表面' },
  { key: 'accent', label: '强调色' }
]

export function findPreset(presetId) {
  return THEME_PRESETS.find((preset) => preset.id === presetId) ?? THEME_PRESETS[0]
}

export function resolveThemeColors(theme, dark) {
  const mode = dark ? 'dark' : 'light'
  return {
    ...findPreset(theme.presetId)[mode],
    ...theme.custom[mode]
  }
}

export function resolveFontStack(fontId) {
  return FONT_STACKS.find((font) => font.id === fontId)?.stack ?? FONT_STACKS[0].stack
}

/** hex（#rrggbb）转 Tailwind/shadcn 使用的 `H S% L%` 三段式。 */
export function hexToHslTriplet(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2
  let hue = 0
  let saturation = 0
  if (max !== min) {
    const delta = max - min
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)
    if (max === r) hue = ((g - b) / delta + (g < b ? 6 : 0)) / 6
    else if (max === g) hue = ((b - r) / delta + 2) / 6
    else hue = ((r - g) / delta + 4) / 6
  }
  return `${Math.round(hue * 360)} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%`
}

export function loadTheme() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (!raw) {
      return {
        ...DEFAULT_THEME,
        custom: { light: {}, dark: {} },
        typo: { ...DEFAULT_TYPO },
        exportStyle: createDefaultExportStyle()
      }
    }
    const parsed = JSON.parse(raw)
    return {
      presetId: parsed.presetId ?? DEFAULT_THEME.presetId,
      custom: {
        light: parsed.custom?.light ?? {},
        dark: parsed.custom?.dark ?? {}
      },
      typo: { ...DEFAULT_TYPO, ...parsed.typo },
      exportStyle: normalizeExportStyle(parsed.exportStyle)
    }
  } catch {
    return {
      ...DEFAULT_THEME,
      custom: { light: {}, dark: {} },
      typo: { ...DEFAULT_TYPO },
      exportStyle: createDefaultExportStyle()
    }
  }
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme))
}

/**
 * 构建主题 CSS；拆成纯函数便于比对与单测。
 * 注意：`html body .milkdown` 选择器必须保留，用来覆盖 Crepe 的默认 token。
 */
export function buildThemeCss(theme, dark) {
  const mode = dark ? 'dark' : 'light'
  const colors = resolveThemeColors(theme, dark)
  const { typo } = theme
  const background = hexToHslTriplet(colors.background)
  const foreground = hexToHslTriplet(colors.foreground)
  const mutedText = hexToHslTriplet(colors.mutedText)
  const line = hexToHslTriplet(colors.line)
  const surface = hexToHslTriplet(colors.surface)
  const accent = hexToHslTriplet(colors.accent)

  return `
${dark ? 'html.dark' : 'html:root'} {
  --background: ${background};
  --foreground: ${foreground};
  --card: ${background};
  --card-foreground: ${foreground};
  --popover: ${surface};
  --popover-foreground: ${foreground};
  --primary: ${accent};
  --primary-foreground: ${background};
  --secondary: ${line};
  --secondary-foreground: ${foreground};
  --muted: ${line};
  --muted-foreground: ${mutedText};
  --accent: ${line};
  --accent-foreground: ${foreground};
  --border: ${line};
  --input: ${line};
  --ring: ${accent};
  --mx-line-height: ${typo.lineHeight};
  --mx-content-width: ${typo.contentWidth}px;
}
html body .milkdown {
  --crepe-color-background: transparent;
  --crepe-color-on-background: ${colors.foreground};
  --crepe-color-surface: ${colors.surface};
  --crepe-color-surface-low: ${colors.line};
  --crepe-color-on-surface: ${colors.foreground};
  --crepe-color-on-surface-variant: ${colors.mutedText};
  --crepe-color-outline: ${colors.line};
  --crepe-color-primary: ${colors.accent};
  --crepe-color-secondary: ${colors.line};
  --crepe-color-on-secondary: ${colors.foreground};
  --crepe-color-inverse: ${colors.foreground};
  --crepe-color-on-inverse: ${colors.background};
  --crepe-color-inline-code: ${colors.foreground};
  --crepe-font-title: ${resolveFontStack(typo.titleFont)};
  --crepe-font-default: ${resolveFontStack(typo.bodyFont)};
  --crepe-base-font-size: ${typo.fontSize}px;
}`
}

export function applyTheme(theme, dark) {
  let style = document.getElementById(THEME_STYLE_ID)
  if (!style) {
    style = document.createElement('style')
    style.id = THEME_STYLE_ID
    document.head.appendChild(style)
  }
  style.textContent = buildThemeCss(theme, dark)
}

/** 判断当前模式是否已存在自定义颜色，用于控制「重置颜色」是否出现。 */
export function hasCustomColors(theme, dark) {
  return Object.keys(theme.custom[dark ? 'dark' : 'light']).length > 0
}

/** 判断排版是否偏离默认值，用于控制「重置排版」是否出现。 */
export function hasCustomTypo(theme) {
  return JSON.stringify(theme.typo) !== JSON.stringify(DEFAULT_TYPO)
}
