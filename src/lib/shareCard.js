/**
 * 纯本地 2x Retina 高清分享长图 / 小红书卡片 / 金句海报渲染引擎。
 * 零外部依赖、零 CDN，直接在 Canvas 2D 上绘制排版级中文卡片并导出 PNG Blob。
 */

import { computeStats, titleFromMarkdown } from './markdown.js'

export const SHARE_CARD_SKINS = [
  {
    id: 'xuanzhi',
    label: '宣纸墨韵',
    bgStart: '#f4efe6',
    bgEnd: '#e8dfd0',
    cardBg: '#fffdf8',
    cardBorder: '#e2d7c3',
    heading: '#1c1917',
    text: '#3b342e',
    muted: '#78716c',
    accent: '#b91c1c',
    quoteBg: '#faf5eb',
    codeBg: '#f4efe4',
    gridColor: ''
  },
  {
    id: 'mist',
    label: '晨雾微光',
    bgStart: '#eef2f7',
    bgEnd: '#dfe7f2',
    cardBg: '#ffffff',
    cardBorder: '#dbe4f0',
    heading: '#0f172a',
    text: '#334155',
    muted: '#64748b',
    accent: '#2563eb',
    quoteBg: '#f5f8fc',
    codeBg: '#f1f5f9',
    gridColor: ''
  },
  {
    id: 'obsidian',
    label: '松烟极夜',
    bgStart: '#141519',
    bgEnd: '#090a0d',
    cardBg: '#1c1e24',
    cardBorder: '#2d313b',
    heading: '#f8fafc',
    text: '#d4d8e1',
    muted: '#8d95a5',
    accent: '#f59e0b',
    quoteBg: '#242730',
    codeBg: '#14161b',
    gridColor: 'rgba(255,255,255,0.035)'
  },
  {
    id: 'sage',
    label: '青野书斋',
    bgStart: '#e3efe5',
    bgEnd: '#cfe2d3',
    cardBg: '#fbfdfb',
    cardBorder: '#c9decb',
    heading: '#143120',
    text: '#2c4234',
    muted: '#5f7667',
    accent: '#059669',
    quoteBg: '#f1f8f3',
    codeBg: '#edf5ef',
    gridColor: ''
  },
  {
    id: 'sunset',
    label: '晚霞暖杏',
    bgStart: '#fdeee4',
    bgEnd: '#f7d9c8',
    cardBg: '#fffdfb',
    cardBorder: '#f2d6c6',
    heading: '#2e1a12',
    text: '#4a3228',
    muted: '#8c695a',
    accent: '#ea580c',
    quoteBg: '#fef6f0',
    codeBg: '#fbf1ea',
    gridColor: ''
  },
  {
    id: 'editorial',
    label: '瑞士网格',
    bgStart: '#f3f3f1',
    bgEnd: '#ecece8',
    cardBg: '#ffffff',
    cardBorder: '#18181b',
    heading: '#09090b',
    text: '#27272a',
    muted: '#71717a',
    accent: '#18181b',
    quoteBg: '#f4f4f5',
    codeBg: '#f4f4f5',
    gridColor: 'rgba(0,0,0,0.045)'
  }
]

export const SHARE_CARD_FORMATS = [
  { id: 'xhs', label: '小红书卡片 (3:4)', desc: '精华封面与要点卡，最适合图文社媒' },
  { id: 'quote', label: '金句海报 (1:1)', desc: '提取文中金句与书签印章，发朋友圈超有质感' },
  { id: 'long', label: '高清文章长图', desc: '保留完整章节结构，适合微信与微博长文分享' }
]

const FONT_SERIF = "Georgia, 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', serif"
const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"
const FONT_MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"

function stripInlineMarkdown(text) {
  return String(text || '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\$([^$]+)\$/g, '$1')
    .trim()
}

export function extractBestQuote(markdown) {
  const lines = String(markdown || '').split('\n')
  const quoteLines = []
  let inQuote = false

  for (const raw of lines) {
    const trimmed = raw.trim()
    if (trimmed.startsWith('>')) {
      const cleaned = stripInlineMarkdown(trimmed.replace(/^>\s*/, '').replace(/^\[!\w+\]\s*/, ''))
      if (cleaned) {
        quoteLines.push(cleaned)
        inQuote = true
      }
    } else if (inQuote) {
      break
    }
  }

  if (quoteLines.length > 0) return quoteLines.join(' ')

  // 退回首段正文
  let inFence = false
  for (const raw of lines) {
    const trimmed = raw.trim()
    if (/^(```|~~~)/.test(trimmed)) {
      inFence = !inFence
      continue
    }
    if (inFence || !trimmed || /^#{1,6}\s/.test(trimmed) || /^[-*+]\s/.test(trimmed)) continue
    const cleaned = stripInlineMarkdown(trimmed)
    if (cleaned.length >= 10) return cleaned
  }

  return '写作工具应该消失在文字背后。好的编辑器让你忘记它的存在。'
}

function parseMarkdownBlocks(markdown) {
  const lines = String(markdown || '').split('\n')
  const blocks = []
  let inFence = false
  let codeLines = []
  let paraLines = []

  const flushParagraph = () => {
    if (!paraLines.length) return
    const text = stripInlineMarkdown(paraLines.join(' '))
    if (text) blocks.push({ type: 'paragraph', text })
    paraLines = []
  }

  for (const raw of lines) {
    const trimmed = raw.trim()
    if (/^(```|~~~)/.test(trimmed)) {
      flushParagraph()
      if (!inFence) {
        inFence = true
        codeLines = []
      } else {
        inFence = false
        blocks.push({ type: 'code', text: codeLines.join('\n').trim() })
      }
      continue
    }

    if (inFence) {
      codeLines.push(raw)
      continue
    }

    if (!trimmed) {
      flushParagraph()
      continue
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph()
      blocks.push({ type: 'hr' })
      continue
    }

    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed)
    if (headingMatch) {
      flushParagraph()
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: stripInlineMarkdown(headingMatch[2])
      })
      continue
    }

    if (trimmed.startsWith('>')) {
      flushParagraph()
      const text = stripInlineMarkdown(trimmed.replace(/^>\s*/, '').replace(/^\[!\w+\]\s*/, ''))
      if (text) blocks.push({ type: 'quote', text })
      continue
    }

    const listMatch = /^(?:[-*+]|\d+\.)\s+(?:\[([ xX])\]\s+)?(.+)$/.exec(trimmed)
    if (listMatch) {
      flushParagraph()
      const marker =
        listMatch[1] !== undefined
          ? listMatch[1].toLowerCase() === 'x'
            ? '☑'
            : '☐'
          : '•'
      blocks.push({
        type: 'listItem',
        marker,
        text: stripInlineMarkdown(listMatch[2])
      })
      continue
    }

    if (trimmed.startsWith('|')) {
      continue
    }

    paraLines.push(trimmed)
  }

  flushParagraph()
  return blocks
}

function wrapText(ctx, text, maxWidth) {
  const lines = []
  const paragraphs = String(text || '').split('\n')

  for (const para of paragraphs) {
    if (!para) {
      lines.push('')
      continue
    }
    let current = ''
    for (const ch of para) {
      const test = current + ch
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current)
        current = ch
      } else {
        current = test
      }
    }
    if (current) lines.push(current)
  }

  return lines
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function paintBackdrop(ctx, width, height, skin) {
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, skin.bgStart)
  gradient.addColorStop(1, skin.bgEnd)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  if (skin.gridColor) {
    ctx.strokeStyle = skin.gridColor
    ctx.lineWidth = 1
    const step = 28
    for (let x = 0; x < width; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
  }
}

function drawSealStamp(ctx, x, y, color, text = '墨写') {
  ctx.save()
  drawRoundedRect(ctx, x, y, 42, 42, 7)
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = color
  ctx.font = `700 15px ${FONT_SERIF}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x + 21, y + 22)
  ctx.restore()
}

export function renderShareCardToCanvas(canvas, options) {
  const {
    markdown = '',
    title = '',
    format = 'xhs',
    skinId = 'xuanzhi',
    author = '墨写创作者',
    customQuote = '',
    showDate = true,
    showStats = true
  } = options

  const skin = SHARE_CARD_SKINS.find((s) => s.id === skinId) || SHARE_CARD_SKINS[0]
  const docTitle = (title || titleFromMarkdown(markdown)).trim()
  const stats = computeStats(markdown)
  const dateLabel = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })

  const dpr = 2
  const blocks = parseMarkdownBlocks(markdown)
  const contentBlocks = blocks.filter((b, i) => !(i === 0 && b.type === 'heading' && b.level === 1))

  if (format === 'quote') {
    const W = 800
    const H = 800
    canvas.width = W * dpr
    canvas.height = H * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)

    paintBackdrop(ctx, W, H, skin)

    // 卡片本体
    const pad = 56
    const cardX = pad
    const cardY = pad
    const cardW = W - pad * 2
    const cardH = H - pad * 2

    ctx.save()
    ctx.shadowColor = 'rgba(15, 23, 42, 0.14)'
    ctx.shadowBlur = 36
    ctx.shadowOffsetY = 14
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24)
    ctx.fillStyle = skin.cardBg
    ctx.fill()
    ctx.restore()

    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24)
    ctx.strokeStyle = skin.cardBorder
    ctx.lineWidth = 1.5
    ctx.stroke()

    // 顶部角标
    ctx.fillStyle = skin.accent
    ctx.font = `600 13px ${FONT_SANS}`
    ctx.fillText('EXCERPT · 墨写摘录', cardX + 52, cardY + 58)

    if (showDate) {
      ctx.fillStyle = skin.muted
      ctx.textAlign = 'right'
      ctx.font = `500 13px ${FONT_MONO}`
      ctx.fillText(dateLabel, cardX + cardW - 52, cardY + 58)
      ctx.textAlign = 'left'
    }

    // 装饰大引号
    ctx.fillStyle = skin.accent
    ctx.globalAlpha = 0.22
    ctx.font = `700 120px ${FONT_SERIF}`
    ctx.fillText('“', cardX + 44, cardY + 190)
    ctx.globalAlpha = 1

    // 金句正文
    const quoteText = (customQuote || extractBestQuote(markdown)).trim()
    ctx.fillStyle = skin.heading
    const fontSize = quoteText.length > 90 ? 25 : quoteText.length > 50 ? 29 : 34
    ctx.font = `600 ${fontSize}px ${FONT_SERIF}`
    const maxTextWidth = cardW - 104
    const quoteLines = wrapText(ctx, quoteText, maxTextWidth).slice(0, 9)
    const lineHeight = fontSize * 1.75
    const totalTextH = quoteLines.length * lineHeight
    let textY = cardY + Math.max(185, (cardH - 130 - totalTextH) / 2 + 40)

    for (const line of quoteLines) {
      ctx.fillText(line, cardX + 52, textY)
      textY += lineHeight
    }

    // 分隔线与底部信息
    const footerY = cardY + cardH - 108
    ctx.strokeStyle = skin.cardBorder
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(cardX + 52, footerY)
    ctx.lineTo(cardX + cardW - 52, footerY)
    ctx.stroke()

    ctx.fillStyle = skin.heading
    ctx.font = `600 17px ${FONT_SANS}`
    const titleShort = docTitle.length > 26 ? `${docTitle.slice(0, 26)}…` : docTitle
    ctx.fillText(`《${titleShort}》`, cardX + 52, footerY + 38)

    ctx.fillStyle = skin.muted
    ctx.font = `400 14px ${FONT_SANS}`
    ctx.fillText(author || '墨写创作者', cardX + 52, footerY + 66)

    drawSealStamp(ctx, cardX + cardW - 94, footerY + 28, skin.accent, '墨写')
    return { width: W, height: H }
  }

  if (format === 'xhs') {
    const W = 750
    const H = 1000
    canvas.width = W * dpr
    canvas.height = H * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)

    paintBackdrop(ctx, W, H, skin)

    const pad = 42
    const cardX = pad
    const cardY = pad
    const cardW = W - pad * 2
    const cardH = H - pad * 2

    ctx.save()
    ctx.shadowColor = 'rgba(15, 23, 42, 0.14)'
    ctx.shadowBlur = 34
    ctx.shadowOffsetY = 12
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24)
    ctx.fillStyle = skin.cardBg
    ctx.fill()
    ctx.restore()

    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24)
    ctx.strokeStyle = skin.cardBorder
    ctx.lineWidth = 1.5
    ctx.stroke()

    // 顶部彩条
    drawRoundedRect(ctx, cardX + 46, cardY + 46, 44, 6, 3)
    ctx.fillStyle = skin.accent
    ctx.fill()

    // 标签与日期
    ctx.fillStyle = skin.muted
    ctx.font = `500 13px ${FONT_SANS}`
    ctx.textAlign = 'right'
    const topMeta = [showStats ? `${stats.words} 字` : '', showDate ? dateLabel : '']
      .filter(Boolean)
      .join(' · ')
    ctx.fillText(topMeta, cardX + cardW - 46, cardY + 54)
    ctx.textAlign = 'left'

    // 大标题
    const innerX = cardX + 46
    const innerW = cardW - 92
    let y = cardY + 106
    ctx.fillStyle = skin.heading
    ctx.font = `700 34px ${FONT_SERIF}`
    const titleLines = wrapText(ctx, docTitle, innerW).slice(0, 3)
    for (const line of titleLines) {
      ctx.fillText(line, innerX, y)
      y += 48
    }

    y += 8
    ctx.strokeStyle = skin.cardBorder
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(innerX, y)
    ctx.lineTo(innerX + innerW, y)
    ctx.stroke()
    y += 32

    // 精华正文块（限制在卡片安全区域内，不溢出底部）
    const safeBottom = cardY + cardH - 118
    for (const block of contentBlocks) {
      if (y > safeBottom - 30) break

      if (block.type === 'heading') {
        y += 8
        ctx.fillStyle = skin.accent
        drawRoundedRect(ctx, innerX, y - 16, 4, 20, 2)
        ctx.fill()

        ctx.fillStyle = skin.heading
        ctx.font = `700 20px ${FONT_SANS}`
        const lines = wrapText(ctx, block.text, innerW - 18)
        for (const line of lines) {
          if (y > safeBottom) break
          ctx.fillText(line, innerX + 16, y)
          y += 30
        }
        y += 6
      } else if (block.type === 'quote') {
        ctx.font = `400 17px ${FONT_SERIF}`
        const lines = wrapText(ctx, block.text, innerW - 36).slice(0, 4)
        const boxH = lines.length * 29 + 24
        if (y + boxH > safeBottom) break

        drawRoundedRect(ctx, innerX, y - 14, innerW, boxH, 10)
        ctx.fillStyle = skin.quoteBg
        ctx.fill()

        drawRoundedRect(ctx, innerX, y - 14, 4, boxH, 2)
        ctx.fillStyle = skin.accent
        ctx.fill()

        ctx.fillStyle = skin.text
        let qy = y + 12
        for (const line of lines) {
          ctx.fillText(line, innerX + 20, qy)
          qy += 29
        }
        y += boxH + 14
      } else if (block.type === 'listItem') {
        ctx.font = `400 18px ${FONT_SANS}`
        const lines = wrapText(ctx, block.text, innerW - 26)
        ctx.fillStyle = skin.accent
        ctx.fillText(block.marker, innerX + 2, y)
        ctx.fillStyle = skin.text
        for (const line of lines) {
          if (y > safeBottom) break
          ctx.fillText(line, innerX + 24, y)
          y += 30
        }
        y += 4
      } else if (block.type === 'paragraph') {
        ctx.fillStyle = skin.text
        ctx.font = `400 18px ${FONT_SANS}`
        const lines = wrapText(ctx, block.text, innerW)
        for (const line of lines) {
          if (y > safeBottom) break
          ctx.fillText(line, innerX, y)
          y += 31
        }
        y += 12
      }
    }

    // 底部署名区
    const footerY = cardY + cardH - 86
    ctx.strokeStyle = skin.cardBorder
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(innerX, footerY)
    ctx.lineTo(innerX + innerW, footerY)
    ctx.stroke()

    ctx.fillStyle = skin.heading
    ctx.font = `600 16px ${FONT_SANS}`
    ctx.fillText(author || '墨写创作者', innerX, footerY + 34)

    ctx.fillStyle = skin.muted
    ctx.font = `400 13px ${FONT_SANS}`
    ctx.fillText('由墨写 · Markdown 创作工坊排版生成', innerX, footerY + 58)

    drawSealStamp(ctx, innerX + innerW - 42, footerY + 20, skin.accent, '墨写')
    return { width: W, height: H }
  }

  // format === 'long'：自适应高度高清文章长图
  const W = 750
  const padX = 36
  const padY = 40
  const cardW = W - padX * 2
  const innerW = cardW - 84

  // 先用离屏测量精确总高度
  const measureCtx = canvas.getContext('2d')
  measureCtx.save()
  let totalY = 128

  measureCtx.font = `700 30px ${FONT_SERIF}`
  const titleLines = wrapText(measureCtx, docTitle, innerW)
  totalY += titleLines.length * 44 + 34

  const layoutOps = []
  for (const block of contentBlocks) {
    if (totalY > 4200) break
    if (block.type === 'hr') {
      layoutOps.push({ type: 'hr', y: totalY })
      totalY += 28
    } else if (block.type === 'heading') {
      totalY += 12
      measureCtx.font = `700 ${block.level <= 2 ? 21 : 18}px ${FONT_SANS}`
      const lines = wrapText(measureCtx, block.text, innerW - 18)
      layoutOps.push({ type: 'heading', level: block.level, lines, y: totalY })
      totalY += lines.length * 32 + 12
    } else if (block.type === 'quote') {
      measureCtx.font = `400 16.5px ${FONT_SERIF}`
      const lines = wrapText(measureCtx, block.text, innerW - 36)
      const boxH = lines.length * 28 + 26
      layoutOps.push({ type: 'quote', lines, boxH, y: totalY })
      totalY += boxH + 18
    } else if (block.type === 'code') {
      measureCtx.font = `400 13.5px ${FONT_MONO}`
      const codeLines = wrapText(measureCtx, block.text, innerW - 32).slice(0, 24)
      const boxH = codeLines.length * 22 + 28
      layoutOps.push({ type: 'code', lines: codeLines, boxH, y: totalY })
      totalY += boxH + 18
    } else if (block.type === 'listItem') {
      measureCtx.font = `400 17px ${FONT_SANS}`
      const lines = wrapText(measureCtx, block.text, innerW - 26)
      layoutOps.push({ type: 'listItem', marker: block.marker, lines, y: totalY })
      totalY += lines.length * 29 + 8
    } else if (block.type === 'paragraph') {
      measureCtx.font = `400 17px ${FONT_SANS}`
      const lines = wrapText(measureCtx, block.text, innerW)
      layoutOps.push({ type: 'paragraph', lines, y: totalY })
      totalY += lines.length * 30 + 16
    }
  }
  measureCtx.restore()

  const cardH = Math.max(540, totalY + 120)
  const H = cardH + padY * 2
  canvas.width = W * dpr
  canvas.height = H * dpr

  const ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)
  paintBackdrop(ctx, W, H, skin)

  const cardX = padX
  const cardY = padY
  const innerX = cardX + 42

  ctx.save()
  ctx.shadowColor = 'rgba(15, 23, 42, 0.12)'
  ctx.shadowBlur = 30
  ctx.shadowOffsetY = 10
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20)
  ctx.fillStyle = skin.cardBg
  ctx.fill()
  ctx.restore()

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20)
  ctx.strokeStyle = skin.cardBorder
  ctx.lineWidth = 1.2
  ctx.stroke()

  // 头部
  drawRoundedRect(ctx, innerX, cardY + 42, 40, 5, 2.5)
  ctx.fillStyle = skin.accent
  ctx.fill()

  ctx.fillStyle = skin.muted
  ctx.font = `500 12.5px ${FONT_SANS}`
  ctx.textAlign = 'right'
  const metaParts = [showStats ? `${stats.words} 字 · 约 ${stats.readMinutes} 分钟` : '', showDate ? dateLabel : '']
    .filter(Boolean)
    .join(' · ')
  ctx.fillText(metaParts, innerX + innerW, cardY + 49)
  ctx.textAlign = 'left'

  let titleY = cardY + 96
  ctx.fillStyle = skin.heading
  ctx.font = `700 30px ${FONT_SERIF}`
  for (const line of titleLines) {
    ctx.fillText(line, innerX, titleY)
    titleY += 44
  }

  ctx.strokeStyle = skin.cardBorder
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(innerX, titleY - 12)
  ctx.lineTo(innerX + innerW, titleY - 12)
  ctx.stroke()

  for (const op of layoutOps) {
    const drawY = cardY + op.y
    if (op.type === 'hr') {
      ctx.strokeStyle = skin.cardBorder
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(innerX, drawY)
      ctx.lineTo(innerX + innerW, drawY)
      ctx.stroke()
    } else if (op.type === 'heading') {
      ctx.fillStyle = skin.accent
      drawRoundedRect(ctx, innerX, drawY - 16, 4, 20, 2)
      ctx.fill()

      ctx.fillStyle = skin.heading
      ctx.font = `700 ${op.level <= 2 ? 21 : 18}px ${FONT_SANS}`
      op.lines.forEach((line, idx) => {
        ctx.fillText(line, innerX + 16, drawY + idx * 32)
      })
    } else if (op.type === 'quote') {
      drawRoundedRect(ctx, innerX, drawY - 16, innerW, op.boxH, 10)
      ctx.fillStyle = skin.quoteBg
      ctx.fill()

      drawRoundedRect(ctx, innerX, drawY - 16, 4, op.boxH, 2)
      ctx.fillStyle = skin.accent
      ctx.fill()

      ctx.fillStyle = skin.text
      ctx.font = `400 16.5px ${FONT_SERIF}`
      op.lines.forEach((line, idx) => {
        ctx.fillText(line, innerX + 20, drawY + 12 + idx * 28)
      })
    } else if (op.type === 'code') {
      drawRoundedRect(ctx, innerX, drawY - 14, innerW, op.boxH, 10)
      ctx.fillStyle = skin.codeBg
      ctx.fill()
      ctx.strokeStyle = skin.cardBorder
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.fillStyle = skin.heading
      ctx.font = `400 13.5px ${FONT_MONO}`
      op.lines.forEach((line, idx) => {
        ctx.fillText(line, innerX + 16, drawY + 12 + idx * 22)
      })
    } else if (op.type === 'listItem') {
      ctx.font = `400 17px ${FONT_SANS}`
      ctx.fillStyle = skin.accent
      ctx.fillText(op.marker, innerX + 2, drawY)
      ctx.fillStyle = skin.text
      op.lines.forEach((line, idx) => {
        ctx.fillText(line, innerX + 24, drawY + idx * 29)
      })
    } else if (op.type === 'paragraph') {
      ctx.fillStyle = skin.text
      ctx.font = `400 17px ${FONT_SANS}`
      op.lines.forEach((line, idx) => {
        ctx.fillText(line, innerX, drawY + idx * 30)
      })
    }
  }

  // 底部落款
  const footerY = cardY + cardH - 88
  ctx.strokeStyle = skin.cardBorder
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(innerX, footerY)
  ctx.lineTo(innerX + innerW, footerY)
  ctx.stroke()

  ctx.fillStyle = skin.heading
  ctx.font = `600 16px ${FONT_SANS}`
  ctx.fillText(author || '墨写创作者', innerX, footerY + 34)

  ctx.fillStyle = skin.muted
  ctx.font = `400 13px ${FONT_SANS}`
  ctx.fillText('由墨写 · Markdown 创作工坊生成高清长图', innerX, footerY + 58)

  drawSealStamp(ctx, innerX + innerW - 42, footerY + 20, skin.accent, '墨写')

  return { width: W, height: H }
}

export function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('导出 PNG 失败'))
    }, 'image/png')
  })
}
