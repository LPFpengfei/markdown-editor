/**
 * 统一的多平台样式引擎：微信公众号 + 今日头条。
 * 作为实时编辑器渲染、一键复制富文本、导出预览和最终 HTML 导出的唯一真源（Single Source of Truth），
 * 彻底消除编辑器显示与导出结果不一致、代码块高亮发黑、公式黑底、深色模式黑字黑底等问题。
 */

export const DEFAULT_TOUTIAO_EXPORT_STYLE_ID = 'toutiao_default'
export const DEFAULT_WECHAT_EXPORT_STYLE_ID = 'wechat_default'
export const DEFAULT_WECHAT_CODE_THEME_ID = 'wechat_mac_dark'

export const DEFAULT_TOUTIAO_PARAGRAPH_STYLE = Object.freeze({
  followTheme: true,
  fontSize: 16,
  fontFamily: 'sans',
  fontWeight: 'normal',
  letterSpacing: 'normal',
  lineHeight: 'normal',
  paragraphSpacing: 'normal'
})

export const DEFAULT_TOUTIAO_CODE_STYLE = Object.freeze({
  followTheme: true,
  macStyle: true,
  fontSize: 13,
  highlightTheme: 'github'
})

export const DEFAULT_WECHAT_FEATURES = Object.freeze({
  headingNumbering: true,
  headingCenter: false,
  linkAsFootnote: true,
  macCodeBlock: true,
  codeLineNumbers: false,
  codeHorizontalScroll: false
})

export const DEFAULT_WECHAT_TYPO = Object.freeze({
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
})

/**
 * 今日头条 8 套精选主题：兼顾层次感、高对比可读性与品牌气质。
 * 每套主题补充了 tagline、swatches 和 quoteBg，供实时工坊视觉卡片与编辑器渲染共用。
 */
export const TOUTIAO_STYLE_PRESET_LIST = Object.freeze([
  {
    id: DEFAULT_TOUTIAO_EXPORT_STYLE_ID,
    label: '头条经典红',
    tagline: '经典资讯红条，干脆利落',
    swatches: ['#fafafa', '#ffffff', '#ff403a', '#111827'],
    vars: {
      '--tt-page-bg': '#f4f5f7',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#22262e',
      '--tt-heading': '#111827',
      '--tt-accent': '#ff403a',
      '--tt-accent-soft': 'rgba(255, 64, 58, 0.09)',
      '--tt-inline-code': '#c92a2a',
      '--tt-inline-code-bg': '#fff5f5',
      '--tt-link': '#0069c2',
      '--tt-quote-text': '#555e6d',
      '--tt-quote-bg': '#f8f9fb',
      '--tt-quote-bar': '#ff403a',
      '--tt-table-border': '#e2e6ec',
      '--tt-table-head-bg': '#f7f8fa',
      '--tt-code-bg': '#f8f9fb',
      '--tt-code-border': '#e5e7eb',
      '--tt-divider': '#eceef2'
    }
  },
  {
    id: 'toutiao_orange_heart',
    label: '暖橙热评',
    tagline: '温润暖橙焦点，观点鲜明',
    swatches: ['#fff7ed', '#ffffff', '#ea580c', '#431407'],
    vars: {
      '--tt-page-bg': '#fdf4eb',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#3d2817',
      '--tt-heading': '#26170b',
      '--tt-accent': '#ea580c',
      '--tt-accent-soft': 'rgba(234, 88, 12, 0.1)',
      '--tt-inline-code': '#c2410c',
      '--tt-inline-code-bg': '#fff7ed',
      '--tt-link': '#c2410c',
      '--tt-quote-text': '#7c4e2d',
      '--tt-quote-bg': '#fff9f2',
      '--tt-quote-bar': '#fb923c',
      '--tt-table-border': '#fed7aa',
      '--tt-table-head-bg': '#fff7ed',
      '--tt-code-bg': '#fffaf3',
      '--tt-code-border': '#fed7aa',
      '--tt-divider': '#fde4c8'
    }
  },
  {
    id: 'toutiao_lapis',
    label: '青金深度',
    tagline: '理性深蓝秩序，适合科普与科技',
    swatches: ['#eff6ff', '#ffffff', '#1d4ed8', '#0f172a'],
    vars: {
      '--tt-page-bg': '#eef4fb',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#1e293b',
      '--tt-heading': '#0b1f4a',
      '--tt-accent': '#1d4ed8',
      '--tt-accent-soft': 'rgba(29, 78, 216, 0.08)',
      '--tt-inline-code': '#1d4ed8',
      '--tt-inline-code-bg': '#eff6ff',
      '--tt-link': '#1e40af',
      '--tt-quote-text': '#475569',
      '--tt-quote-bg': '#f4f8ff',
      '--tt-quote-bar': '#3b82f6',
      '--tt-table-border': '#cbdcf7',
      '--tt-table-head-bg': '#eff6ff',
      '--tt-code-bg': '#f5f9ff',
      '--tt-code-border': '#dbeafe',
      '--tt-divider': '#dce7f7'
    }
  },
  {
    id: 'toutiao_mint_cat',
    label: '物理猫 · 薄荷',
    tagline: '清透青碧护眼，轻量清爽',
    swatches: ['#ecfeff', '#fcfffe', '#0d9488', '#134e4a'],
    vars: {
      '--tt-page-bg': '#ebf8f7',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#1f3f44',
      '--tt-heading': '#0f4c49',
      '--tt-accent': '#0d9488',
      '--tt-accent-soft': 'rgba(13, 148, 136, 0.1)',
      '--tt-inline-code': '#0f766e',
      '--tt-inline-code-bg': '#f0fdfa',
      '--tt-link': '#0f766e',
      '--tt-quote-text': '#3b6b6a',
      '--tt-quote-bg': '#f2fbfa',
      '--tt-quote-bar': '#14b8a6',
      '--tt-table-border': '#b2ebe4',
      '--tt-table-head-bg': '#f0fdfa',
      '--tt-code-bg': '#f4fcfb',
      '--tt-code-border': '#ccfbf1',
      '--tt-divider': '#cceee9'
    }
  },
  {
    id: 'toutiao_maize',
    label: '麦穗书卷',
    tagline: '暖黄纸感书评，适合文化与人文',
    swatches: ['#fef9e7', '#fffef9', '#b45309', '#422006'],
    vars: {
      '--tt-page-bg': '#f8f2e2',
      '--tt-card-bg': '#fffef9',
      '--tt-text': '#3a2d18',
      '--tt-heading': '#2c1c08',
      '--tt-accent': '#b45309',
      '--tt-accent-soft': 'rgba(180, 83, 9, 0.09)',
      '--tt-inline-code': '#92400e',
      '--tt-inline-code-bg': '#fef3c7',
      '--tt-link': '#b45309',
      '--tt-quote-text': '#6e5633',
      '--tt-quote-bg': '#fdf8ea',
      '--tt-quote-bar': '#d97706',
      '--tt-table-border': '#ebd8a7',
      '--tt-table-head-bg': '#fef9e7',
      '--tt-code-bg': '#fcf7e8',
      '--tt-code-border': '#f0dca8',
      '--tt-divider': '#efe3c5'
    }
  },
  {
    id: 'toutiao_purple',
    label: '绛紫专栏',
    tagline: '优雅紫韵层次，适合创意与设计',
    swatches: ['#f5f3ff', '#ffffff', '#7c3aed', '#2e1065'],
    vars: {
      '--tt-page-bg': '#f3effb',
      '--tt-card-bg': '#ffffff',
      '--tt-text': '#2c264a',
      '--tt-heading': '#2e1065',
      '--tt-accent': '#7c3aed',
      '--tt-accent-soft': 'rgba(124, 58, 237, 0.09)',
      '--tt-inline-code': '#6d28d9',
      '--tt-inline-code-bg': '#f5f3ff',
      '--tt-link': '#6d28d9',
      '--tt-quote-text': '#5b4e8a',
      '--tt-quote-bg': '#f8f5ff',
      '--tt-quote-bar': '#9333ea',
      '--tt-table-border': '#ddd6fe',
      '--tt-table-head-bg': '#f5f3ff',
      '--tt-code-bg': '#f8f6ff',
      '--tt-code-border': '#e9d5ff',
      '--tt-divider': '#e5dcfa'
    }
  },
  {
    id: 'toutiao_pie',
    label: '暖芥末',
    tagline: '鲜活明黄点睛，轻快有记忆点',
    swatches: ['#fefce8', '#fffef8', '#ca8a04', '#3f3212'],
    vars: {
      '--tt-page-bg': '#f7f4e4',
      '--tt-card-bg': '#fffef8',
      '--tt-text': '#383016',
      '--tt-heading': '#1f1c10',
      '--tt-accent': '#ca8a04',
      '--tt-accent-soft': 'rgba(202, 138, 4, 0.12)',
      '--tt-inline-code': '#a16207',
      '--tt-inline-code-bg': '#fef9c3',
      '--tt-link': '#a16207',
      '--tt-quote-text': '#6b5d2f',
      '--tt-quote-bg': '#fefce8',
      '--tt-quote-bar': '#eab308',
      '--tt-table-border': '#f3e19c',
      '--tt-table-head-bg': '#fefce8',
      '--tt-code-bg': '#fdfbe9',
      '--tt-code-border': '#f3e19c',
      '--tt-divider': '#efe3b3'
    }
  },
  {
    id: 'toutiao_rainbow',
    label: '霓虹极光',
    tagline: '柔和彩雾卡片，年轻视觉系',
    swatches: ['#fdf2f8', '#ffffff', '#db2777', '#1f2937'],
    vars: {
      '--tt-page-bg': '#f4f2f8',
      '--tt-card-bg': 'linear-gradient(145deg, #ffffff 0%, #fff7fb 46%, #f4f8ff 100%)',
      '--tt-text': '#1f2937',
      '--tt-heading': '#111827',
      '--tt-accent': '#db2777',
      '--tt-accent-soft': 'rgba(219, 39, 119, 0.09)',
      '--tt-inline-code': '#7c3aed',
      '--tt-inline-code-bg': '#fdf2f8',
      '--tt-link': '#2563eb',
      '--tt-quote-text': '#4b5563',
      '--tt-quote-bg': 'rgba(255, 255, 255, 0.8)',
      '--tt-quote-bar': '#ec4899',
      '--tt-table-border': '#e9d5ff',
      '--tt-table-head-bg': '#faf5ff',
      '--tt-code-bg': '#fbf9ff',
      '--tt-code-border': '#e5e7eb',
      '--tt-divider': '#ece7f5'
    }
  }
])

/**
 * 微信公众号 8 套高审美排版风格（兼容旧 ID：wechat_default / wechat_blue / wechat_green / wechat_gray）。
 * 新增 headingVariant 控制标题装饰造型（classic-pill / editorial-center / left-ribbon / minimal-line），
 * 让不同模板真正具有差异化杂志质感，而不是只改一个主色。
 */
export const WECHAT_LAYOUT_PRESET_LIST = Object.freeze([
  {
    id: DEFAULT_WECHAT_EXPORT_STYLE_ID,
    label: '朱砂经典',
    tagline: '标志性朱红序号胶囊，醒目抓睛',
    headingVariant: 'pill',
    swatches: ['#f5f4f2', '#ffffff', '#d93829', '#18181b'],
    palette: {
      pageBg: '#f2f1ef',
      cardBg: '#ffffff',
      heading: '#18181b',
      text: '#2c2c30',
      mutedText: '#6f6f76',
      accent: '#d93829',
      accentStrong: '#b91c1c',
      accentSoft: '#fef2f2',
      border: '#e7e5e4',
      surface: '#faf8f7',
      tableStripe: '#fafafa',
      taskUnchecked: '#94a3b8'
    }
  },
  {
    id: 'wechat_blue',
    label: '极客科技蓝',
    tagline: '理性冷静，适合技术复盘与产品深度文',
    headingVariant: 'ribbon',
    swatches: ['#eef4fb', '#ffffff', '#2563eb', '#0f172a'],
    palette: {
      pageBg: '#edf2f9',
      cardBg: '#ffffff',
      heading: '#0f172a',
      text: '#1e293b',
      mutedText: '#64748b',
      accent: '#2563eb',
      accentStrong: '#1d4ed8',
      accentSoft: '#eff6ff',
      border: '#dbeafe',
      surface: '#f5f9ff',
      tableStripe: '#f8fafc',
      taskUnchecked: '#94a3b8'
    }
  },
  {
    id: 'wechat_green',
    label: '松烟森绿',
    tagline: '微信生态原生亲和力，清雅护眼',
    headingVariant: 'pill',
    swatches: ['#edf7f1', '#ffffff', '#059669', '#14532d'],
    palette: {
      pageBg: '#ecf5f0',
      cardBg: '#ffffff',
      heading: '#123d2a',
      text: '#24302a',
      mutedText: '#55685e',
      accent: '#059669',
      accentStrong: '#047857',
      accentSoft: '#ecfdf5',
      border: '#ccebd9',
      surface: '#f4fbf7',
      tableStripe: '#f7fcf9',
      taskUnchecked: '#86efac'
    }
  },
  {
    id: 'wechat_gray',
    label: '极简杂志黑',
    tagline: '克制留白与高对比黑白，杂志专栏气质',
    headingVariant: 'minimal',
    swatches: ['#efefef', '#ffffff', '#18181b', '#52525b'],
    palette: {
      pageBg: '#ededed',
      cardBg: '#ffffff',
      heading: '#111113',
      text: '#27272a',
      mutedText: '#71717a',
      accent: '#27272a',
      accentStrong: '#09090b',
      accentSoft: '#f4f4f5',
      border: '#e4e4e7',
      surface: '#f8f8f9',
      tableStripe: '#fafafa',
      taskUnchecked: '#a1a1aa'
    }
  },
  {
    id: 'wechat_amber',
    label: '书斋暖金',
    tagline: '复古暖纸与琥珀焦糖，适合随笔与长读',
    headingVariant: 'editorial',
    swatches: ['#f5efe3', '#fffdf8', '#b45309', '#3b2818'],
    palette: {
      pageBg: '#f3ece0',
      cardBg: '#fffdf8',
      heading: '#2e1d0f',
      text: '#3d2e20',
      mutedText: '#7c6a55',
      accent: '#b45309',
      accentStrong: '#92400e',
      accentSoft: '#fef6e7',
      border: '#e9dcc6',
      surface: '#fbf6ec',
      tableStripe: '#fdfaf3',
      taskUnchecked: '#bfa98a'
    }
  },
  {
    id: 'wechat_violet',
    label: 'AI 暮光紫',
    tagline: '现代前卫的靛紫视觉，适合 AI 与设计专栏',
    headingVariant: 'pill',
    swatches: ['#f3f0fb', '#ffffff', '#6d28d9', '#1e1b4b'],
    palette: {
      pageBg: '#f1eef9',
      cardBg: '#ffffff',
      heading: '#1e1b4b',
      text: '#2d2a44',
      mutedText: '#6b6588',
      accent: '#7c3aed',
      accentStrong: '#5b21b6',
      accentSoft: '#f5f3ff',
      border: '#e4dcfb',
      surface: '#f8f6ff',
      tableStripe: '#faf8ff',
      taskUnchecked: '#a78bfa'
    }
  },
  {
    id: 'wechat_rose',
    label: '山茶绯粉',
    tagline: '细腻柔和的玫瑰绯色，适合生活方式与人物',
    headingVariant: 'editorial',
    swatches: ['#fdf2f5', '#ffffff', '#be185d', '#3b1526'],
    palette: {
      pageBg: '#f9eff3',
      cardBg: '#ffffff',
      heading: '#3b1526',
      text: '#3c2530',
      mutedText: '#7d5c6b',
      accent: '#db2777',
      accentStrong: '#9d174d',
      accentSoft: '#fdf2f8',
      border: '#f5d0e0',
      surface: '#fef7fa',
      tableStripe: '#fffafd',
      taskUnchecked: '#d89ab4'
    }
  },
  {
    id: 'wechat_teal',
    label: '深海青黛',
    tagline: '沉稳商业研报感，适合分析与行业洞察',
    headingVariant: 'ribbon',
    swatches: ['#edf6f7', '#ffffff', '#0f766e', '#133136'],
    palette: {
      pageBg: '#ebf3f4',
      cardBg: '#ffffff',
      heading: '#0f2f34',
      text: '#22383c',
      mutedText: '#587176',
      accent: '#0f766e',
      accentStrong: '#115e59',
      accentSoft: '#f0fdfa',
      border: '#cde6e4',
      surface: '#f4fbfa',
      tableStripe: '#f8fcfc',
      taskUnchecked: '#7eb5b1'
    }
  }
])

export const WECHAT_CODE_THEME_PRESET_LIST = Object.freeze([
  {
    id: DEFAULT_WECHAT_CODE_THEME_ID,
    label: 'Mac 深色',
    isDark: true,
    panelBg: '#18181b',
    panelBorder: '#27272a',
    barBg: '#222227',
    barBorder: '#2e2e35',
    barText: '#a1a1aa',
    codeText: '#e4e4e7',
    activeLineBg: 'rgba(255, 255, 255, 0.045)',
    selectionBg: 'rgba(96, 165, 250, 0.25)',
    token: {
      comment: '#8b949e',
      string: '#86efac',
      number: '#fbbf24',
      keyword: '#f87171',
      title: '#60a5fa',
      builtin: '#67e8f9',
      attr: '#f472b6',
      variable: '#e4e4e7',
      type: '#c4b5fd',
      punctuation: '#d4d4d8'
    }
  },
  {
    id: 'wechat_github',
    label: 'GitHub 浅色',
    isDark: false,
    panelBg: '#f6f8fa',
    panelBorder: '#d0d7de',
    barBg: '#eef2f6',
    barBorder: '#d0d7de',
    barText: '#57606a',
    codeText: '#24292f',
    activeLineBg: 'rgba(15, 23, 42, 0.035)',
    selectionBg: 'rgba(37, 99, 235, 0.16)',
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
    isDark: true,
    panelBg: '#272822',
    panelBorder: '#3e3d32',
    barBg: '#32332b',
    barBorder: '#46453a',
    barText: '#cfcfc2',
    codeText: '#f8f8f2',
    activeLineBg: 'rgba(255, 255, 255, 0.05)',
    selectionBg: 'rgba(249, 38, 114, 0.24)',
    token: {
      comment: '#8e8a75',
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
    isDark: true,
    panelBg: '#282c34',
    panelBorder: '#3a404a',
    barBg: '#21252b',
    barBorder: '#3a404a',
    barText: '#9da5b4',
    codeText: '#d7dae0',
    activeLineBg: 'rgba(255, 255, 255, 0.04)',
    selectionBg: 'rgba(97, 175, 239, 0.24)',
    token: {
      comment: '#7f848e',
      string: '#98c379',
      number: '#d19a66',
      keyword: '#c678dd',
      title: '#61afef',
      builtin: '#56b6c2',
      attr: '#e06c75',
      variable: '#d7dae0',
      type: '#e5c07b',
      punctuation: '#abb2bf'
    }
  },
  {
    id: 'wechat_atom_one_light',
    label: 'Atom One Light',
    isDark: false,
    panelBg: '#fafafa',
    panelBorder: '#e5e7eb',
    barBg: '#f3f4f6',
    barBorder: '#e5e7eb',
    barText: '#4b5563',
    codeText: '#1f2937',
    activeLineBg: 'rgba(15, 23, 42, 0.03)',
    selectionBg: 'rgba(37, 99, 235, 0.14)',
    token: {
      comment: '#6b7280',
      string: '#15803d',
      number: '#c2410c',
      keyword: '#7c3aed',
      title: '#2563eb',
      builtin: '#0e7490',
      attr: '#be123c',
      variable: '#1f2937',
      type: '#0369a1',
      punctuation: '#374151'
    }
  },
  {
    id: 'wechat_theme',
    label: '微信松绿浅色',
    isDark: false,
    panelBg: '#f6ffed',
    panelBorder: '#b7eb8f',
    barBg: '#eefbe2',
    barBorder: '#b7eb8f',
    barText: '#3f6600',
    codeText: '#224200',
    activeLineBg: 'rgba(35, 120, 4, 0.045)',
    selectionBg: 'rgba(82, 196, 26, 0.2)',
    token: {
      comment: '#73826d',
      string: '#237804',
      number: '#ad6800',
      keyword: '#531dab',
      title: '#1765ad',
      builtin: '#08979c',
      attr: '#cf1322',
      variable: '#224200',
      type: '#096dd9',
      punctuation: '#224200'
    }
  }
])

export const TOUTIAO_CODE_THEME_PRESET_LIST = Object.freeze([
  {
    id: 'github',
    label: 'GitHub 浅色',
    isDark: false,
    panelBg: '#f6f8fa',
    panelBorder: '#e2e8f0',
    barBg: '#eef2f6',
    barBorder: '#e2e8f0',
    barText: '#64748b',
    codeText: '#24292f',
    activeLineBg: 'rgba(15, 23, 42, 0.035)',
    selectionBg: 'rgba(37, 99, 235, 0.16)',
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
    id: 'atom-one-dark',
    label: 'Atom One Dark',
    isDark: true,
    panelBg: '#282c34',
    panelBorder: '#3a404a',
    barBg: '#21252b',
    barBorder: '#3a404a',
    barText: '#9da5b4',
    codeText: '#d7dae0',
    activeLineBg: 'rgba(255, 255, 255, 0.045)',
    selectionBg: 'rgba(97, 175, 239, 0.24)',
    token: {
      comment: '#7f848e',
      string: '#98c379',
      number: '#d19a66',
      keyword: '#c678dd',
      title: '#61afef',
      builtin: '#56b6c2',
      attr: '#e06c75',
      variable: '#d7dae0',
      type: '#e5c07b',
      punctuation: '#abb2bf'
    }
  },
  {
    id: 'atom-one-light',
    label: 'Atom One Light',
    isDark: false,
    panelBg: '#fafafa',
    panelBorder: '#e5e7eb',
    barBg: '#f3f4f6',
    barBorder: '#e5e7eb',
    barText: '#4b5563',
    codeText: '#1f2937',
    activeLineBg: 'rgba(15, 23, 42, 0.03)',
    selectionBg: 'rgba(37, 99, 235, 0.14)',
    token: {
      comment: '#6b7280',
      string: '#15803d',
      number: '#c2410c',
      keyword: '#7c3aed',
      title: '#2563eb',
      builtin: '#0e7490',
      attr: '#be123c',
      variable: '#1f2937',
      type: '#0369a1',
      punctuation: '#374151'
    }
  },
  {
    id: 'dracula',
    label: 'Dracula',
    isDark: true,
    panelBg: '#282a36',
    panelBorder: '#44475a',
    barBg: '#21222c',
    barBorder: '#44475a',
    barText: '#bd93f9',
    codeText: '#f8f8f2',
    activeLineBg: 'rgba(255, 255, 255, 0.05)',
    selectionBg: 'rgba(189, 147, 249, 0.25)',
    token: {
      comment: '#8293c9',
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
    label: 'GitHub Dark',
    isDark: true,
    panelBg: '#0d1117',
    panelBorder: '#30363d',
    barBg: '#161b22',
    barBorder: '#30363d',
    barText: '#9da7b3',
    codeText: '#e6edf3',
    activeLineBg: 'rgba(255, 255, 255, 0.045)',
    selectionBg: 'rgba(56, 139, 253, 0.28)',
    token: {
      comment: '#8b949e',
      string: '#a5d6ff',
      number: '#79c0ff',
      keyword: '#ff7b72',
      title: '#d2a8ff',
      builtin: '#ffa657',
      attr: '#7ee787',
      variable: '#e6edf3',
      type: '#f2cc60',
      punctuation: '#c9d1d9'
    }
  },
  {
    id: 'monokai',
    label: 'Monokai',
    isDark: true,
    panelBg: '#272822',
    panelBorder: '#3f3f33',
    barBg: '#2f3028',
    barBorder: '#3f3f33',
    barText: '#cfcfc2',
    codeText: '#f8f8f2',
    activeLineBg: 'rgba(255, 255, 255, 0.05)',
    selectionBg: 'rgba(249, 38, 114, 0.24)',
    token: {
      comment: '#8e8a75',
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
    label: 'Solarized Dark',
    isDark: true,
    panelBg: '#002b36',
    panelBorder: '#0b3e4b',
    barBg: '#073642',
    barBorder: '#0b3e4b',
    barText: '#93a1a1',
    codeText: '#b5c4c4',
    activeLineBg: 'rgba(255, 255, 255, 0.04)',
    selectionBg: 'rgba(38, 139, 210, 0.25)',
    token: {
      comment: '#6c858d',
      string: '#2aa198',
      number: '#d33682',
      keyword: '#859900',
      title: '#268bd2',
      builtin: '#cb4b16',
      attr: '#b58900',
      variable: '#b5c4c4',
      type: '#6c71c4',
      punctuation: '#93a1a1'
    }
  },
  {
    id: 'solarized-light',
    label: 'Solarized Light',
    isDark: false,
    panelBg: '#fdf6e3',
    panelBorder: '#eee8d5',
    barBg: '#f5efdc',
    barBorder: '#eee8d5',
    barText: '#657b83',
    codeText: '#586e75',
    activeLineBg: 'rgba(101, 123, 131, 0.06)',
    selectionBg: 'rgba(38, 139, 210, 0.16)',
    token: {
      comment: '#839496',
      string: '#2aa198',
      number: '#d33682',
      keyword: '#859900',
      title: '#268bd2',
      builtin: '#cb4b16',
      attr: '#b58900',
      variable: '#586e75',
      type: '#6c71c4',
      punctuation: '#657b83'
    }
  },
  {
    id: 'xcode',
    label: 'Xcode',
    isDark: false,
    panelBg: '#f8fafc',
    panelBorder: '#dce3ed',
    barBg: '#eef2f7',
    barBorder: '#dce3ed',
    barText: '#4b5563',
    codeText: '#1f2937',
    activeLineBg: 'rgba(15, 23, 42, 0.03)',
    selectionBg: 'rgba(37, 99, 235, 0.14)',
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

export const TOUTIAO_STYLE_PRESET_MAP = Object.freeze(
  Object.fromEntries(TOUTIAO_STYLE_PRESET_LIST.map((item) => [item.id, item]))
)
export const WECHAT_LAYOUT_PRESET_MAP = Object.freeze(
  Object.fromEntries(WECHAT_LAYOUT_PRESET_LIST.map((item) => [item.id, item]))
)
export const WECHAT_CODE_THEME_PRESET_MAP = Object.freeze(
  Object.fromEntries(WECHAT_CODE_THEME_PRESET_LIST.map((item) => [item.id, item]))
)
export const TOUTIAO_CODE_THEME_PRESET_MAP = Object.freeze(
  Object.fromEntries(TOUTIAO_CODE_THEME_PRESET_LIST.map((item) => [item.id, item]))
)

export const TOUTIAO_EXPORT_STYLE_OPTIONS = Object.freeze(
  TOUTIAO_STYLE_PRESET_LIST.map(({ id, label, tagline, swatches }) => ({
    id,
    label,
    tagline,
    swatches
  }))
)
export const WECHAT_EXPORT_STYLE_OPTIONS = Object.freeze(
  WECHAT_LAYOUT_PRESET_LIST.map(({ id, label, tagline, swatches, headingVariant }) => ({
    id,
    label,
    tagline,
    swatches,
    headingVariant
  }))
)
export const WECHAT_EXPORT_CODE_THEME_OPTIONS = Object.freeze(
  WECHAT_CODE_THEME_PRESET_LIST.map(({ id, label, isDark, panelBg, token }) => ({
    id,
    label,
    isDark,
    panelBg,
    accent: token.keyword
  }))
)
export const TOUTIAO_CODE_THEME_OPTIONS = Object.freeze(
  TOUTIAO_CODE_THEME_PRESET_LIST.map(({ id, label, isDark, panelBg, token }) => ({
    id,
    label,
    isDark,
    panelBg,
    accent: token.keyword
  }))
)

export function resolveToutiaoStylePreset(styleId) {
  return TOUTIAO_STYLE_PRESET_MAP[styleId] || TOUTIAO_STYLE_PRESET_MAP[DEFAULT_TOUTIAO_EXPORT_STYLE_ID]
}

export function resolveWechatLayoutPreset(styleId) {
  return WECHAT_LAYOUT_PRESET_MAP[styleId] || WECHAT_LAYOUT_PRESET_MAP[DEFAULT_WECHAT_EXPORT_STYLE_ID]
}

export function resolveWechatCodeThemePreset(themeId) {
  return WECHAT_CODE_THEME_PRESET_MAP[themeId] || WECHAT_CODE_THEME_PRESET_MAP[DEFAULT_WECHAT_CODE_THEME_ID]
}

export function resolveToutiaoCodeThemePreset(themeId) {
  return TOUTIAO_CODE_THEME_PRESET_MAP[themeId] || TOUTIAO_CODE_THEME_PRESET_MAP.github
}

export function clampNumber(value, min, max, fallback) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return fallback
  return Math.min(max, Math.max(min, numeric))
}

export function normalizeHexColor(value) {
  const hex = String(value || '').trim()
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : ''
}

export function hexToRgb(hex) {
  const normalized = normalizeHexColor(hex)
  if (!normalized) return null
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16)
  }
}

export function withAlpha(hex, alpha, fallback) {
  const rgb = hexToRgb(hex)
  if (!rgb) return fallback
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
}

export function resolveExportFontStack(
  fontId,
  fallback = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif"
) {
  const stacks = {
    default: fallback,
    follow: fallback,
    sans: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif",
    serif: "Georgia, 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', serif",
    kai: "'Kaiti SC', 'STKaiti', 'KaiTi', 'Noto Serif SC', serif",
    mono: "ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace"
  }
  return stacks[fontId] || fallback
}

export function resolveToutiaoParagraphSpacing(optionId, fallback = 1) {
  const presets = {
    small: 0.65,
    normal: fallback,
    large: 1.45,
    xlarge: 1.85
  }
  return presets[optionId] ?? fallback
}

export function normalizeToutiaoExportOptions(options = {}) {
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

export function normalizeWechatExportOptions(options = {}) {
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

export function resolveToutiaoPreviewTheme(options = {}) {
  const normalizedOptions = normalizeToutiaoExportOptions(options)
  const preset = resolveToutiaoStylePreset(normalizedOptions.styleId)
  const codeTheme = normalizedOptions.toutiaoCode.followTheme
    ? resolveToutiaoCodeThemePreset('github')
    : resolveToutiaoCodeThemePreset(normalizedOptions.toutiaoCode.highlightTheme)

  const fontWeightMap = {
    light: 400,
    normal: 400,
    bold: 600
  }
  const letterSpacingMap = {
    small: 0,
    normal: 0.25,
    large: 0.6,
    xlarge: 1
  }
  const lineHeightMap = {
    small: 1.6,
    normal: 1.78,
    large: 1.95,
    xlarge: 2.1
  }

  const followTheme = normalizedOptions.toutiaoParagraph.followTheme

  return {
    styleId: normalizedOptions.styleId,
    preset,
    vars: { ...preset.vars },
    paragraph: {
      ...normalizedOptions.toutiaoParagraph,
      fontSize: followTheme ? 16 : normalizedOptions.toutiaoParagraph.fontSize,
      fontStack: followTheme
        ? resolveExportFontStack('sans')
        : resolveExportFontStack(normalizedOptions.toutiaoParagraph.fontFamily),
      fontWeight: followTheme
        ? 400
        : fontWeightMap[normalizedOptions.toutiaoParagraph.fontWeight] || 400,
      letterSpacingPx: followTheme
        ? 0.25
        : letterSpacingMap[normalizedOptions.toutiaoParagraph.letterSpacing] ?? 0.25,
      lineHeight: followTheme
        ? 1.78
        : lineHeightMap[normalizedOptions.toutiaoParagraph.lineHeight] || 1.78,
      paragraphSpacingEm: followTheme
        ? 1
        : resolveToutiaoParagraphSpacing(normalizedOptions.toutiaoParagraph.paragraphSpacing, 1)
    },
    code: {
      ...normalizedOptions.toutiaoCode,
      fontSize: normalizedOptions.toutiaoCode.followTheme ? 13 : normalizedOptions.toutiaoCode.fontSize,
      theme: codeTheme
    }
  }
}

export function resolveWechatPreviewTheme(options = {}) {
  const normalizedOptions = normalizeWechatExportOptions(options)
  const preset = resolveWechatLayoutPreset(normalizedOptions.styleId)
  const { palette: basePalette, headingVariant } = preset
  const accent = normalizedOptions.wechatTypography.themeColor || basePalette.accent
  const accentStrong = normalizedOptions.wechatTypography.themeColor || basePalette.accentStrong
  const accentSoft = normalizedOptions.wechatTypography.themeColor
    ? withAlpha(accent, 0.08, basePalette.accentSoft)
    : basePalette.accentSoft
  const border = normalizedOptions.wechatTypography.themeColor
    ? withAlpha(accent, 0.24, basePalette.border)
    : basePalette.border
  const surface = normalizedOptions.wechatTypography.themeColor
    ? withAlpha(accent, 0.06, basePalette.surface)
    : basePalette.surface
  const tableStripe = normalizedOptions.wechatTypography.themeColor
    ? withAlpha(accent, 0.04, basePalette.tableStripe)
    : basePalette.tableStripe
  const bodyFont = resolveExportFontStack(normalizedOptions.wechatTypography.bodyFont)
  const headingFont = resolveExportFontStack(normalizedOptions.wechatTypography.headingFont, bodyFont)
  const quoteFont = resolveExportFontStack(normalizedOptions.wechatTypography.quoteFont, bodyFont)
  const codeTheme = resolveWechatCodeThemePreset(normalizedOptions.codeThemeId)

  return {
    styleId: normalizedOptions.styleId,
    codeThemeId: normalizedOptions.codeThemeId,
    headingVariant: headingVariant || 'pill',
    preset,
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
      accentSoft,
      border,
      surface,
      tableStripe
    },
    codeTheme
  }
}

/**
 * 把代码块主题的 token 完整映射到 CodeMirror 6 使用的 --code-syntax-* CSS 变量，
 * 保证编辑区代码块无论深浅背景都有高对比、准确的语法高亮。
 */
function buildCodeSyntaxVars(codeTheme) {
  const token = codeTheme?.token || {}
  return {
    '--mx-code-syntax-keyword': token.keyword || '#cf222e',
    '--mx-code-syntax-comment': token.comment || '#6e7781',
    '--mx-code-syntax-string': token.string || '#0a3069',
    '--mx-code-syntax-number': token.number || '#0550ae',
    '--mx-code-syntax-function': token.title || '#8250df',
    '--mx-code-syntax-property': token.attr || '#0550ae',
    '--mx-code-syntax-type': token.type || '#953800',
    '--mx-code-syntax-operator': token.keyword || '#cf222e',
    '--mx-code-syntax-variable': token.variable || codeTheme?.codeText || '#24292f',
    '--mx-code-syntax-invalid': token.keyword || '#a40e26',
    '--mx-platform-code-active-line': codeTheme?.activeLineBg || 'transparent',
    '--mx-platform-code-selection': codeTheme?.selectionBg || 'rgba(59, 130, 246, 0.2)'
  }
}

/**
 * 为主界面实时编辑器构建全量 CSS 变量与类名。
 * 深色模式下自动保护纸面对比度：
 * - platformDarkPaper=false（默认）：外围画布沉浸深灰，文章纸面保持真实白纸预览（所见即所得）；
 * - platformDarkPaper=true：模拟微信公众号/头条夜间深色阅读模式，纸面、文字、边框、引用成套切换。
 */
export function buildLiveStagePresentation({ styleType, exportStyle = {}, dark = false }) {
  if (styleType === 'normal') {
    return {
      canvasClass: ['editor-canvas--normal'],
      canvasStyle: {},
      stageClass: [],
      stageStyle: { maxWidth: 'var(--mx-content-width, 860px)' }
    }
  }

  const viewport = exportStyle.stageViewport === 'mobile' ? 'mobile' : 'desktop'
  const simulateDarkPaper = Boolean(dark && exportStyle.platformDarkPaper)

  if (styleType === 'toutiao') {
    const previewTheme = resolveToutiaoPreviewTheme({
      styleId: exportStyle.toutiaoStyleId,
      toutiaoParagraph: exportStyle.toutiaoParagraph,
      toutiaoCode: exportStyle.toutiaoCode
    })
    const { vars, paragraph, code } = previewTheme
    const codeTheme = code.theme
    const codeFollowTheme = code.followTheme

    const effectiveCodeTheme =
      simulateDarkPaper && codeFollowTheme
        ? resolveToutiaoCodeThemePreset('github-dark')
        : codeTheme

    const pageBg = dark ? '#111215' : vars['--tt-page-bg']
    const cardBg = simulateDarkPaper ? '#191b20' : vars['--tt-card-bg']
    const text = simulateDarkPaper ? '#e5e7eb' : vars['--tt-text']
    const heading = simulateDarkPaper ? '#f8fafc' : vars['--tt-heading']
    const muted = simulateDarkPaper ? '#9ca3af' : vars['--tt-quote-text']
    const quoteBg = simulateDarkPaper ? '#20232a' : vars['--tt-quote-bg']
    const border = simulateDarkPaper ? '#2e333d' : vars['--tt-table-border']
    const divider = simulateDarkPaper ? '#2a2f38' : vars['--tt-divider']
    const inlineBg = simulateDarkPaper ? 'rgba(255,255,255,0.08)' : vars['--tt-inline-code-bg']
    const inlineColor = simulateDarkPaper ? '#fda4af' : vars['--tt-inline-code']
    const tableHeadBg = simulateDarkPaper ? '#22262e' : vars['--tt-table-head-bg']

    const codeBg = codeFollowTheme && !simulateDarkPaper ? vars['--tt-code-bg'] : effectiveCodeTheme.panelBg
    const codeBorder =
      codeFollowTheme && !simulateDarkPaper ? vars['--tt-code-border'] : effectiveCodeTheme.panelBorder
    const codeBarBg =
      codeFollowTheme && !simulateDarkPaper ? vars['--tt-table-head-bg'] : effectiveCodeTheme.barBg
    const codeBarBorder =
      codeFollowTheme && !simulateDarkPaper ? vars['--tt-code-border'] : effectiveCodeTheme.barBorder
    const codeBarText =
      codeFollowTheme && !simulateDarkPaper ? vars['--tt-quote-text'] : effectiveCodeTheme.barText
    const codeText =
      codeFollowTheme && !simulateDarkPaper ? vars['--tt-text'] : effectiveCodeTheme.codeText

    return {
      canvasClass: [
        'editor-canvas--platform',
        'editor-canvas--toutiao',
        viewport === 'mobile' ? 'editor-canvas--mobile' : 'editor-canvas--desktop',
        simulateDarkPaper ? 'editor-canvas--paper-dark' : 'editor-canvas--paper-light'
      ],
      canvasStyle: {
        '--mx-platform-page-bg': pageBg
      },
      stageClass: [
        'editor-stage--platform',
        'editor-stage--toutiao',
        viewport === 'mobile' ? 'editor-stage--mobile' : 'editor-stage--desktop',
        !codeFollowTheme && code.macStyle ? 'editor-stage--toutiao-mac-code' : '',
        simulateDarkPaper ? 'editor-stage--paper-dark' : 'editor-stage--paper-light'
      ],
      stageStyle: {
        '--mx-platform-page-bg': pageBg,
        '--mx-platform-card-bg': cardBg,
        '--mx-platform-text': text,
        '--mx-platform-heading': heading,
        '--mx-platform-accent': vars['--tt-accent'],
        '--mx-platform-accent-strong': vars['--tt-accent'],
        '--mx-platform-accent-soft': vars['--tt-accent-soft'],
        '--mx-platform-link': simulateDarkPaper ? '#60a5fa' : vars['--tt-link'],
        '--mx-platform-muted': muted,
        '--mx-platform-quote-bg': quoteBg,
        '--mx-platform-quote-bar': vars['--tt-quote-bar'],
        '--mx-platform-border': border,
        '--mx-platform-divider': divider,
        '--mx-platform-table-head-bg': tableHeadBg,
        '--mx-platform-inline-bg': inlineBg,
        '--mx-platform-inline-color': inlineColor,
        '--mx-platform-math-bg': simulateDarkPaper ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)',
        '--mx-platform-math-surface': simulateDarkPaper ? '#1e2128' : '#ffffff',
        '--mx-platform-body-font': paragraph.fontStack,
        '--mx-platform-body-size': `${paragraph.fontSize}px`,
        '--mx-platform-body-weight': String(paragraph.fontWeight),
        '--mx-platform-letter-spacing': `${paragraph.letterSpacingPx}px`,
        '--mx-platform-line-height': String(paragraph.lineHeight),
        '--mx-platform-paragraph-gap': `${paragraph.paragraphSpacingEm}em`,
        '--mx-platform-code-bg': codeBg,
        '--mx-platform-code-border': codeBorder,
        '--mx-platform-code-bar-bg': codeBarBg,
        '--mx-platform-code-bar-border': codeBarBorder,
        '--mx-platform-code-bar-text': codeBarText,
        '--mx-platform-code-text': codeText,
        '--mx-platform-code-size': `${code.fontSize}px`,
        '--mx-platform-code-line-height': '1.75',
        '--mx-platform-dot-red': '#ff5f57',
        '--mx-platform-dot-yellow': '#febc2e',
        '--mx-platform-dot-green': '#28c840',
        ...buildCodeSyntaxVars(effectiveCodeTheme)
      }
    }
  }

  // 微信公众号
  const previewTheme = resolveWechatPreviewTheme({
    styleId: exportStyle.wechatStyleId,
    codeThemeId: exportStyle.wechatCodeThemeId,
    wechatFeatures: exportStyle.wechatFeatures,
    wechatTypography: exportStyle.wechatTypography
  })
  const { typography, palette, codeTheme, features, headingVariant } = previewTheme
  const codeWrap = features.codeHorizontalScroll ? 'pre' : 'pre-wrap'
  const codeWordBreak = features.codeHorizontalScroll ? 'normal' : 'break-word'

  const pageBg = dark ? '#101114' : palette.pageBg
  const cardBg = simulateDarkPaper ? '#19191b' : palette.cardBg
  const text = simulateDarkPaper ? '#e4e4e7' : palette.text
  const heading = simulateDarkPaper ? '#f4f4f5' : palette.heading
  const muted = simulateDarkPaper ? '#a1a1aa' : palette.mutedText
  const border = simulateDarkPaper ? '#2e2e34' : palette.border
  const surface = simulateDarkPaper ? '#222227' : palette.surface
  const tableStripe = simulateDarkPaper ? '#1e1e23' : palette.tableStripe
  const inlineBg = simulateDarkPaper ? 'rgba(255,255,255,0.08)' : palette.accentSoft
  const accentStrong = simulateDarkPaper ? palette.accent : palette.accentStrong

  return {
    canvasClass: [
      'editor-canvas--platform',
      'editor-canvas--wechat',
      viewport === 'mobile' ? 'editor-canvas--mobile' : 'editor-canvas--desktop',
      simulateDarkPaper ? 'editor-canvas--paper-dark' : 'editor-canvas--paper-light'
    ],
    canvasStyle: {
      '--mx-platform-page-bg': pageBg
    },
    stageClass: [
      'editor-stage--platform',
      'editor-stage--wechat',
      `editor-stage--wechat-variant-${headingVariant}`,
      viewport === 'mobile' ? 'editor-stage--mobile' : 'editor-stage--desktop',
      features.headingNumbering ? 'editor-stage--wechat-heading-num' : '',
      features.headingCenter ? 'editor-stage--wechat-heading-center' : '',
      features.macCodeBlock ? 'editor-stage--wechat-mac-code' : '',
      features.codeLineNumbers ? 'editor-stage--wechat-code-lines' : '',
      features.codeHorizontalScroll ? 'editor-stage--wechat-code-scroll' : '',
      typography.paragraphIndent ? 'editor-stage--wechat-indent' : '',
      simulateDarkPaper ? 'editor-stage--paper-dark' : 'editor-stage--paper-light'
    ],
    stageStyle: {
      '--mx-platform-page-bg': pageBg,
      '--mx-platform-card-bg': cardBg,
      '--mx-platform-text': text,
      '--mx-platform-heading': heading,
      '--mx-platform-accent': palette.accent,
      '--mx-platform-accent-strong': accentStrong,
      '--mx-platform-accent-soft': simulateDarkPaper ? 'rgba(255,255,255,0.06)' : palette.accentSoft,
      '--mx-platform-link': palette.accent,
      '--mx-platform-muted': muted,
      '--mx-platform-border': border,
      '--mx-platform-divider': border,
      '--mx-platform-surface': surface,
      '--mx-platform-inline-bg': inlineBg,
      '--mx-platform-inline-color': accentStrong,
      '--mx-platform-math-bg': simulateDarkPaper ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)',
      '--mx-platform-math-surface': simulateDarkPaper ? '#1e1e22' : '#ffffff',
      '--mx-platform-table-stripe': tableStripe,
      '--mx-platform-task-unchecked': palette.taskUnchecked,
      '--mx-platform-body-font': typography.bodyFont,
      '--mx-platform-heading-font': typography.headingFont,
      '--mx-platform-quote-font': typography.quoteFont,
      '--mx-platform-body-size': `${typography.bodyFontSize}px`,
      '--mx-platform-letter-spacing': `${typography.letterSpacing}px`,
      '--mx-platform-line-height': String(typography.lineHeight),
      '--mx-platform-paragraph-gap': `${typography.paragraphSpacing}px`,
      '--mx-platform-side-padding': `${typography.sidePadding}px`,
      '--mx-platform-table-size': `${typography.tableFontSize}px`,
      '--mx-platform-code-size': `${typography.codeFontSize}px`,
      '--mx-platform-code-line-height': String(typography.codeLineHeight),
      '--mx-platform-code-bg': codeTheme.panelBg,
      '--mx-platform-code-border': codeTheme.panelBorder,
      '--mx-platform-code-bar-bg': codeTheme.barBg,
      '--mx-platform-code-bar-border': codeTheme.barBorder,
      '--mx-platform-code-bar-text': codeTheme.barText,
      '--mx-platform-code-text': codeTheme.codeText,
      '--mx-platform-code-wrap': codeWrap,
      '--mx-platform-code-word-break': codeWordBreak,
      '--mx-platform-dot-red': '#ff5f57',
      '--mx-platform-dot-yellow': '#febc2e',
      '--mx-platform-dot-green': '#28c840',
      ...buildCodeSyntaxVars(codeTheme)
    }
  }
}

/** 获取当前平台模式下的活跃强调色，用于顶栏胶囊指示点与微交互反馈。 */
export function resolveActiveStyleAccent(styleType, exportStyle = {}) {
  if (styleType === 'wechat') {
    const resolved = resolveWechatPreviewTheme({
      styleId: exportStyle.wechatStyleId,
      codeThemeId: exportStyle.wechatCodeThemeId,
      wechatFeatures: exportStyle.wechatFeatures,
      wechatTypography: exportStyle.wechatTypography
    })
    return resolved.palette.accent
  }
  if (styleType === 'toutiao') {
    const preset = resolveToutiaoStylePreset(exportStyle.toutiaoStyleId)
    return preset.vars['--tt-accent']
  }
  return ''
}
