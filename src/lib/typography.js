/**
 * 中文排版一键润色引擎 + 多平台发布前体检仪。
 * 纯本地确定性算法，智能跳过代码块、行内代码、LaTeX 公式、URL 与图片语法，绝不误伤结构。
 */

import { computeStats, extractOutline, titleFromMarkdown } from './markdown.js'

const CJK_CHAR = '[\\u4e00-\\u9fff\\u3400-\\u4dbf]'
const LATIN_DIGIT = '[A-Za-z0-9]'

const RE_CJK_TO_LATIN = new RegExp(`(${CJK_CHAR})(${LATIN_DIGIT})`, 'g')
const RE_LATIN_TO_CJK = new RegExp(`(${LATIN_DIGIT})(${CJK_CHAR})`, 'g')
const RE_PROTECTED_INLINE =
  /(`[^`\n]+`|\$\$(?:[^$]|\\\$)+?\$\$|\$(?![\s\d$])(?:\\.|[^$\\\r\n])+?\$(?!\d)|!\[[^\]]*\]\([^)]*\)|\[[^\]]*\]\([^)]*\)|https?:\/\/[^\s)<>]+)/g

function transformProseOnly(line, transformer) {
  const parts = line.split(RE_PROTECTED_INLINE)
  return parts
    .map((part, index) => {
      // 奇数下标是捕获组命中的受保护片段（代码、公式、链接、URL）
      if (index % 2 === 1) return part
      return transformer(part)
    })
    .join('')
}

function applyPanguToText(text) {
  let count = 0
  let next = text.replace(RE_CJK_TO_LATIN, (_, a, b) => {
    count += 1
    return `${a} ${b}`
  })
  next = next.replace(RE_LATIN_TO_CJK, (_, a, b) => {
    count += 1
    return `${a} ${b}`
  })
  return { text: next, count }
}

function applyChinesePunctuationToText(text) {
  let count = 0
  let next = text
    .replace(/([\u4e00-\u9fff]),\s*/g, (_, ch) => {
      count += 1
      return `${ch}，`
    })
    .replace(/([\u4e00-\u9fff])!\s*/g, (_, ch) => {
      count += 1
      return `${ch}！`
    })
    .replace(/([\u4e00-\u9fff])\?\s*/g, (_, ch) => {
      count += 1
      return `${ch}？`
    })
    .replace(/([\u4e00-\u9fff]);\s*/g, (_, ch) => {
      count += 1
      return `${ch}；`
    })
    .replace(/([\u4e00-\u9fff]):\s*(?!\/\/)/g, (_, ch) => {
      count += 1
      return `${ch}：`
    })
    .replace(/([\u4e00-\u9fff])\.{3,}/g, (_, ch) => {
      count += 1
      return `${ch}……`
    })

  return { text: next, count }
}

export function polishMarkdown(
  markdown,
  options = {
    panguSpacing: true,
    headingSpacing: true,
    punctuation: true,
    blankLines: true
  }
) {
  const source = String(markdown || '')
  const lines = source.split('\n')
  const stats = {
    panguCount: 0,
    headingCount: 0,
    punctuationCount: 0,
    blankLineCount: 0
  }

  let inFence = false
  let inMathBlock = false
  const outLines = []

  for (let i = 0; i < lines.length; i += 1) {
    let line = lines[i]
    const trimmed = line.trim()

    if (/^(```|~~~)/.test(trimmed)) {
      inFence = !inFence
      outLines.push(line)
      continue
    }
    if (inFence) {
      outLines.push(line)
      continue
    }

    if (/^\$\$/.test(trimmed)) {
      // 单行 $$...$$ 不翻转块状态
      if (!/^\$\$.+\$\$$/.test(trimmed)) {
        inMathBlock = !inMathBlock
      }
      outLines.push(line)
      continue
    }
    if (inMathBlock) {
      outLines.push(line)
      continue
    }

    // 1. 修复不规范标题空格（如 ##标题 -> ## 标题）
    if (options.headingSpacing && /^(#{1,6})([^\s#].*)$/.test(line)) {
      line = line.replace(/^(#{1,6})([^\s#].*)$/, '$1 $2')
      stats.headingCount += 1
    }

    // 2. 盘古中英文数字混排空格
    if (options.panguSpacing) {
      line = transformProseOnly(line, (segment) => {
        const res = applyPanguToText(segment)
        stats.panguCount += res.count
        return res.text
      })
    }

    // 3. 中文全角标点规范化
    if (options.punctuation) {
      line = transformProseOnly(line, (segment) => {
        const res = applyChinesePunctuationToText(segment)
        stats.punctuationCount += res.count
        return res.text
      })
    }

    // 4. 行尾多余空白清理
    if (options.blankLines && /[ \t]+$/.test(line)) {
      const cleaned = line.replace(/[ \t]+$/, '')
      if (cleaned !== line) {
        stats.blankLineCount += 1
        line = cleaned
      }
    }

    outLines.push(line)
  }

  let result = outLines.join('\n')

  if (options.blankLines) {
    result = result.replace(/\n{3,}/g, () => {
      stats.blankLineCount += 1
      return '\n\n'
    })
  }

  // 生成简洁行级变更预览
  const diffLines = []
  const origArr = source.split('\n')
  const nextArr = result.split('\n')
  const maxLen = Math.max(origArr.length, nextArr.length)
  for (let i = 0; i < maxLen; i += 1) {
    const before = origArr[i]
    const after = nextArr[i]
    if (before !== after) {
      diffLines.push({
        lineNo: i + 1,
        before: before ?? '',
        after: after ?? ''
      })
    }
  }

  const totalChanges =
    stats.panguCount + stats.headingCount + stats.punctuationCount + stats.blankLineCount

  return {
    result,
    changed: result !== source,
    totalChanges,
    stats,
    diffLines: diffLines.slice(0, 60)
  }
}

/**
 * 提取纯文本摘要，用于微信公众号 / 今日头条信息流模拟预览。
 */
export function extractArticleSummary(markdown, maxLen = 78) {
  const lines = String(markdown || '').split('\n')
  let inFence = false
  const prose = []

  for (const raw of lines) {
    const line = raw.trim()
    if (/^(```|~~~)/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence || !line) continue
    if (/^#{1,6}\s+/.test(line)) continue
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) continue
    if (/^!\[.*\]\(.*\)$/.test(line)) continue
    if (/^\$\$/.test(line)) continue

    const clean = line
      .replace(/^>\s*/, '')
      .replace(/^[-*+]\s+(\[[ xX]\]\s+)?/, '')
      .replace(/^\d+\.\s+/, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_~`]/g, '')
      .trim()

    if (clean.length >= 6) prose.push(clean)
    if (prose.join(' ').length >= maxLen + 20) break
  }

  const joined = prose.join(' ').replace(/\s+/g, ' ').trim()
  if (!joined) return '暂无正文摘要，开始写作后这里将实时展示信息流摘要预览。'
  return joined.length > maxLen ? `${joined.slice(0, maxLen)}…` : joined
}

/**
 * 发布前体检仪：分析文章结构、阅读体验、平台适配度，输出 0-100 健康分与可执行建议。
 */
export function inspectArticleForPublish(markdown, docTitle) {
  const source = String(markdown || '')
  const stats = computeStats(source)
  const outline = extractOutline(source)
  const title = (docTitle || titleFromMarkdown(source)).trim()

  const lines = source.split('\n')
  let inFence = false
  let codeBlockCount = 0
  let formulaCount = 0
  let imageCount = 0
  let missingAltImages = 0
  let externalLinkCount = 0
  let brokenLinkCount = 0
  const longParagraphs = []
  let paragraphCount = 0

  for (let idx = 0; idx < lines.length; idx += 1) {
    const raw = lines[idx]
    const trimmed = raw.trim()

    if (/^(```|~~~)/.test(trimmed)) {
      if (!inFence) {
        if (/^```latex\b/i.test(trimmed)) formulaCount += 1
        else codeBlockCount += 1
      }
      inFence = !inFence
      continue
    }
    if (inFence) continue

    if (/^\$\$/.test(trimmed)) {
      formulaCount += 1
      continue
    }
    const inlineMathMatches = trimmed.match(/\$(?![\s\d$])(?:\\.|[^$\\\r\n])+?\$(?!\d)/g)
    if (inlineMathMatches) formulaCount += inlineMathMatches.length

    const imgMatches = [...trimmed.matchAll(/!\[([^\]]*)\]\(([^)]*)\)/g)]
    for (const m of imgMatches) {
      imageCount += 1
      if (!m[1].trim()) missingAltImages += 1
    }

    const linkMatches = [...trimmed.matchAll(/(?<!!)\[([^\]]+)\]\(([^)]*)\)/g)]
    for (const m of linkMatches) {
      const href = m[2].trim()
      if (!href) brokenLinkCount += 1
      else if (/^https?:\/\//i.test(href)) externalLinkCount += 1
    }

    if (
      trimmed &&
      !/^#{1,6}\s/.test(trimmed) &&
      !/^[-*+]\s/.test(trimmed) &&
      !/^\d+\.\s/.test(trimmed) &&
      !/^>/.test(trimmed) &&
      !/^\|/.test(trimmed) &&
      !/^(-{3,}|\*{3,})$/.test(trimmed)
    ) {
      paragraphCount += 1
      const plainLen = trimmed.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_~`]/g, '').length
      if (plainLen > 165) {
        longParagraphs.push({
          line: idx,
          length: plainLen,
          excerpt: `${trimmed.slice(0, 34)}…`
        })
      }
    }
  }

  // 检测标题跳级
  const headingJumps = []
  for (let i = 1; i < outline.length; i += 1) {
    if (outline[i].level - outline[i - 1].level > 1) {
      headingJumps.push({
        from: outline[i - 1],
        to: outline[i]
      })
    }
  }

  // 检测中英混排黏连数
  const polishProbe = polishMarkdown(source, {
    panguSpacing: true,
    headingSpacing: true,
    punctuation: false,
    blankLines: false
  })

  const items = []
  let score = 100

  // 1. 标题长度
  const titleLen = title.length
  if (!title || title === '未命名文档') {
    score -= 12
    items.push({
      level: 'warn',
      title: '缺少一级文章标题',
      detail: '建议以 `# 标题` 开头，便于微信公众号与今日头条识别主标题。'
    })
  } else if (titleLen > 30) {
    score -= 8
    items.push({
      level: 'warn',
      title: `标题偏长（${titleLen} 字）`,
      detail: '微信公众号与今日头条信息流建议控制在 12–28 字以内，避免核心词被折行截断。'
    })
  } else if (titleLen < 6) {
    score -= 4
    items.push({
      level: 'tip',
      title: `标题较简短（${titleLen} 字）`,
      detail: '适当补充情绪词或核心价值点，有助于提升信息流点击率。'
    })
  } else {
    items.push({
      level: 'pass',
      title: `标题长度黄金区间（${titleLen} 字）`,
      detail: '在微信订阅号列表与头条推荐流中均可完整展现。'
    })
  }

  // 2. 标题层级
  if (headingJumps.length > 0) {
    score -= Math.min(12, headingJumps.length * 6)
    items.push({
      level: 'warn',
      title: `发现 ${headingJumps.length} 处标题层级跳级`,
      detail: `例如从 H${headingJumps[0].from.level}「${headingJumps[0].from.text}」直接跳到 H${headingJumps[0].to.level}「${headingJumps[0].to.text}」。`,
      jumpHeading: headingJumps[0].to
    })
  } else if (outline.length >= 2) {
    items.push({
      level: 'pass',
      title: `文档结构清晰（共 ${outline.length} 个章节标题）`,
      detail: '标题层级连续完整，适合微信 H2 自动编号与大纲阅读。'
    })
  }

  // 3. 长段落检测
  if (longParagraphs.length > 0) {
    score -= Math.min(18, longParagraphs.length * 6)
    items.push({
      level: 'warn',
      title: `发现 ${longParagraphs.length} 个移动端超长段落（>165 字）`,
      detail: `首处位于第 ${longParagraphs[0].line + 1} 行（${longParagraphs[0].length} 字）：“${longParagraphs[0].excerpt}”。手机端建议每段 3–5 行为佳。`
    })
  } else if (paragraphCount > 0) {
    items.push({
      level: 'pass',
      title: '段落呼吸感良好',
      detail: '所有正文段落均在手机端舒适阅读长度内，无大段压迫感。'
    })
  }

  // 4. 中英混排间距
  if (polishProbe.stats.panguCount > 0 || polishProbe.stats.headingCount > 0) {
    score -= Math.min(10, Math.ceil((polishProbe.stats.panguCount + polishProbe.stats.headingCount) / 2))
    items.push({
      level: 'tip',
      title: `可优化 ${polishProbe.stats.panguCount + polishProbe.stats.headingCount} 处中英文混排间距`,
      detail: '切换到「一键排版润色」即可自动补齐优雅盘古空格，不影响代码块与公式。',
      action: 'polish'
    })
  } else {
    items.push({
      level: 'pass',
      title: '中英文与数字排版间距规范',
      detail: '混排可读性良好。'
    })
  }

  // 5. 空链接与图片说明
  if (brokenLinkCount > 0) {
    score -= 10
    items.push({
      level: 'warn',
      title: `存在 ${brokenLinkCount} 处空白链接地址`,
      detail: '请检查 Markdown 中 `[]()` 未填写 URL 的位置。'
    })
  }

  if (missingAltImages > 0) {
    score -= 4
    items.push({
      level: 'tip',
      title: `${missingAltImages} 张图片缺少说明文字（alt）`,
      detail: '补充简短图注不仅更友好，也可作为微信/头条图片说明。'
    })
  }

  // 6. 微信外链提示
  if (externalLinkCount > 0) {
    items.push({
      level: 'tip',
      title: `正文包含 ${externalLinkCount} 个外部链接`,
      detail: '微信公众号正文不支持直接跳转外部链接，系统已默认开启「外链转文末脚注」自动收敛。'
    })
  }

  score = Math.max(0, Math.min(100, score))

  return {
    score,
    title,
    summary: extractArticleSummary(source),
    metrics: {
      words: stats.words,
      lines: stats.lines,
      readMinutes: stats.readMinutes,
      paragraphs: paragraphCount,
      headings: outline.length,
      codeBlocks: codeBlockCount,
      formulas: formulaCount,
      images: imageCount,
      externalLinks: externalLinkCount
    },
    items
  }
}
