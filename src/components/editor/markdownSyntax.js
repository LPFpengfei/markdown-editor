import { Plugin, PluginKey } from '@milkdown/kit/prose/state'
import { Decoration, DecorationSet } from '@milkdown/kit/prose/view'
import { $prose } from '@milkdown/kit/utils'

const key = new PluginKey('markdown-syntax')

function overlaps(selection, from, to) {
  return selection.empty
    ? selection.from >= from && selection.from <= to
    : selection.from <= to && selection.to >= from
}

/** 收集选中范围内连续同类型 mark，合并成一段，避免为每个字符生成一个 widget。 */
function collectMarks(doc) {
  const ranges = []
  const last = new Map()
  doc.descendants((node, pos) => {
    if (!node.isText) return
    for (const mark of node.marks) {
      const previous = last.get(mark.type.name)
      if (previous?.mark.eq(mark) && previous.to === pos) {
        previous.to = pos + node.nodeSize
        continue
      }
      const range = { from: pos, to: pos + node.nodeSize, mark }
      ranges.push(range)
      last.set(mark.type.name, range)
    }
  })
  return ranges
}

/** 与目标站一致的 mark 标记符；未知 mark 返回 null，不渲染语法。 */
function markersFor(range) {
  const marker = typeof range.mark.attrs.marker === 'string' ? range.mark.attrs.marker : '*'
  switch (range.mark.type.name) {
    case 'strong':
      return [marker.repeat(2), marker.repeat(2)]
    case 'emphasis':
      return [marker, marker]
    case 'strike_through':
      return ['~~', '~~']
    case 'inlineCode':
      return ['`', '`']
    case 'link': {
      const href = String(range.mark.attrs.href ?? '')
      const title = typeof range.mark.attrs.title === 'string' ? ` "${range.mark.attrs.title}"` : ''
      return ['[', `](${href}${title})`]
    }
    default:
      return null
  }
}

function widget(pos, text, widgetKey, side, extraClass = '') {
  return Decoration.widget(pos, () => {
    const span = document.createElement('span')
    span.className = `sujian-markdown-syntax ${extraClass}`.trim()
    span.contentEditable = 'false'
    span.textContent = text
    return span
  }, { key: widgetKey, side, ignoreSelection: true })
}

function buildDecorations(state) {
  const decorations = []
  const { selection } = state

  for (const range of collectMarks(state.doc)) {
    if (!overlaps(selection, range.from, range.to)) continue
    const markers = markersFor(range)
    if (!markers) continue
    const [start, end] = markers
    decorations.push(
      widget(range.from, start, `${range.mark.type.name}:${range.from}:start`, -1),
      widget(range.to, end, `${range.mark.type.name}:${range.to}:end`, 1)
    )
  }

  state.doc.descendants((node, pos) => {
    const from = pos + 1
    const to = pos + node.nodeSize - 1
    if (!overlaps(selection, from, to)) return
    if (node.type.name === 'heading') {
      const level = Number(node.attrs.level) || 1
      decorations.push(widget(from, `${'#'.repeat(level)} `, `heading:${pos}`, -1, 'sujian-markdown-block-syntax'))
    }
    if (node.type.name === 'blockquote') {
      let childPos = from
      node.forEach((child) => {
        if (child.isTextblock) {
          decorations.push(
            widget(childPos + 1, '> ', `blockquote:${childPos}`, -1, 'sujian-markdown-block-syntax')
          )
        }
        childPos += child.nodeSize
      })
    }
  })

  return DecorationSet.create(state.doc, decorations)
}

function createMarkdownSyntaxPlugin() {
  return new Plugin({
      key,
      state: {
        init: (_config, state) => buildDecorations(state),
        apply: (tr, previous, _oldState, newState) => {
          if (!tr.docChanged && !tr.selectionSet) return previous
          return buildDecorations(newState)
        }
      },
      props: {
        decorations(state) {
          return key.getState(state)
        }
      }
  })
}

export const markdownSyntaxPlugin = $prose(() => createMarkdownSyntaxPlugin())
export { createMarkdownSyntaxPlugin }
