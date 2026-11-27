import { commandsCtx, editorViewCtx } from '@milkdown/kit/core'
import {
  blockquoteSchema,
  bulletListSchema,
  codeBlockSchema,
  insertImageCommand,
  inlineCodeSchema,
  liftListItemCommand,
  listItemSchema,
  orderedListSchema,
  paragraphSchema,
  setBlockTypeCommand,
  toggleInlineCodeCommand,
  turnIntoTextCommand,
  wrapInBlockquoteCommand,
  wrapInBulletListCommand,
  wrapInHeadingCommand,
  wrapInOrderedListCommand
} from '@milkdown/kit/preset/commonmark'
import { insertTableCommand, toggleStrikethroughCommand } from '@milkdown/kit/preset/gfm'
import { toggleLinkCommand } from '@milkdown/kit/component/link-tooltip'
import { $useKeymap } from '@milkdown/kit/utils'
import { toggleMark } from '@milkdown/kit/prose/commands'
import { liftTarget } from '@milkdown/kit/prose/transform'

function call(ctx, command, payload) {
  const commands = ctx.get(commandsCtx)
  return payload === undefined ? commands.call(command.key) : commands.call(command.key, payload)
}

function findParent($from, nodeType) {
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)
    if (node.type === nodeType) return { node, pos: $from.before(depth) }
  }
  return null
}

/** 把列表整体从一种类型改成另一种，并同步每个 list_item 的 label/listType。 */
function convertList(state, parent, listType, itemType) {
  const transaction = state.tr
  const order = Number(parent.node.attrs.order) || 1
  transaction.setNodeMarkup(parent.pos, listType, {
    ...parent.node.attrs,
    ...(listType.name === 'ordered_list' ? { order } : {})
  })
  parent.node.forEach((child, offset, index) => {
    if (child.type !== itemType) return
    transaction.setNodeMarkup(parent.pos + 1 + offset, undefined, {
      ...child.attrs,
      label: listType.name === 'ordered_list' ? `${order + index}.` : '•',
      listType: listType.name === 'ordered_list' ? 'ordered' : 'bullet'
    })
  })
  return transaction
}

function typoraHeadingShortcut(level) {
  return /Mac/i.test(navigator.platform) ? `Mod-${level}` : `Ctrl-Alt-${level}`
}

export function handleCodeMirrorTyporaShortcut(editor, event) {
  if (!(event.target instanceof Element) || !event.target.closest('.cm-content')) return false
  const key = event.key.toLowerCase()
  const mod = event.metaKey || event.ctrlKey
  if (!mod || !event.shiftKey || (key !== 'k' && key !== 'm')) return false

  const ctx = editor.ctx
  const view = ctx.get(editorViewCtx)
  const codeBlock = codeBlockSchema.type(ctx)
  const parent = view.state.selection.$from.parent
  if (parent.type !== codeBlock) return false

  const isLatex = parent.attrs.language === 'latex'
  const shouldExit = key === 'k' || isLatex
  const handled = call(ctx, setBlockTypeCommand, {
    nodeType: shouldExit ? paragraphSchema.type(ctx) : codeBlock,
    attrs: shouldExit ? null : { language: 'latex' }
  })
  if (!handled) return false

  // CodeMirror 会消费内部键盘事件；在捕获阶段交回同一个 ProseMirror 命令。
  event.preventDefault()
  event.stopPropagation()
  view.focus()
  return true
}

/** 退出引用：与目标站一致，把 blockquote 内容提升一级。 */
function exitBlockquote(state, dispatch) {
  const range = state.selection.$from.blockRange(state.selection.$to)
  const target = range && liftTarget(range)
  if (target == null) return false
  dispatch?.(state.tr.lift(range, target).scrollIntoView())
  return true
}

const typoraShortcuts = $useKeymap('typoraShortcuts', {
  TyporaParagraph: {
    shortcuts: typoraHeadingShortcut(0),
    command: (ctx) => () => call(ctx, turnIntoTextCommand)
  },
  TyporaHeading1: {
    shortcuts: typoraHeadingShortcut(1),
    command: (ctx) => () => call(ctx, wrapInHeadingCommand, 1)
  },
  TyporaHeading2: {
    shortcuts: typoraHeadingShortcut(2),
    command: (ctx) => () => call(ctx, wrapInHeadingCommand, 2)
  },
  TyporaHeading3: {
    shortcuts: typoraHeadingShortcut(3),
    command: (ctx) => () => call(ctx, wrapInHeadingCommand, 3)
  },
  TyporaHeading4: {
    shortcuts: typoraHeadingShortcut(4),
    command: (ctx) => () => call(ctx, wrapInHeadingCommand, 4)
  },
  TyporaHeading5: {
    shortcuts: typoraHeadingShortcut(5),
    command: (ctx) => () => call(ctx, wrapInHeadingCommand, 5)
  },
  TyporaHeading6: {
    shortcuts: typoraHeadingShortcut(6),
    command: (ctx) => () => call(ctx, wrapInHeadingCommand, 6)
  },
  TyporaInlineCode: {
    shortcuts: 'Mod-Shift-`',
    command: (ctx) => (state, dispatch) => {
      if (state.selection.empty) {
        return toggleMark(inlineCodeSchema.type(ctx))(state, dispatch)
      }
      return call(ctx, toggleInlineCodeCommand)
    }
  },
  TyporaStrikethrough: {
    shortcuts: 'Alt-Shift-5',
    command: (ctx) => () => call(ctx, toggleStrikethroughCommand)
  },
  TyporaLink: {
    shortcuts: 'Mod-k',
    command: (ctx) => () => call(ctx, toggleLinkCommand)
  },
  TyporaImage: {
    shortcuts: 'Mod-Shift-i',
    command: (ctx) => () => call(ctx, insertImageCommand)
  },
  TyporaBlockquote: {
    shortcuts: 'Mod-Shift-q',
    command: (ctx) => (state, dispatch) => {
      const parent = findParent(state.selection.$from, blockquoteSchema.type(ctx))
      return parent ? exitBlockquote(state, dispatch) : call(ctx, wrapInBlockquoteCommand)
    }
  },
  TyporaCodeBlock: {
    shortcuts: 'Mod-Shift-k',
    command: (ctx) => (state) => {
      const codeBlock = codeBlockSchema.type(ctx)
      const paragraph = paragraphSchema.type(ctx)
      const isCodeBlock = state.selection.$from.parent.type === codeBlock
      return call(ctx, setBlockTypeCommand, {
        nodeType: isCodeBlock ? paragraph : codeBlock,
        attrs: isCodeBlock ? null : { language: '' }
      })
    }
  },
  TyporaMathBlock: {
    shortcuts: 'Mod-Shift-m',
    command: (ctx) => (state) => {
      const codeBlock = codeBlockSchema.type(ctx)
      const paragraph = paragraphSchema.type(ctx)
      const parent = state.selection.$from.parent
      const isLatex = parent.type === codeBlock && parent.attrs.language === 'latex'
      return call(ctx, setBlockTypeCommand, {
        nodeType: isLatex ? paragraph : codeBlock,
        attrs: isLatex ? null : { language: 'latex' }
      })
    }
  },
  TyporaTable: {
    shortcuts: 'Mod-t',
    command: (ctx) => () => call(ctx, insertTableCommand, { row: 3, col: 3 })
  },
  TyporaOrderedList: {
    shortcuts: ['Mod-Shift-[', 'Mod-Shift-{'],
    command: (ctx) => (state, dispatch) => {
      const ordered = orderedListSchema.type(ctx)
      const bullet = bulletListSchema.type(ctx)
      const item = listItemSchema.type(ctx)
      const parent = findParent(state.selection.$from, ordered) ?? findParent(state.selection.$from, bullet)
      if (parent?.node.type === ordered) {
        return call(ctx, liftListItemCommand)
      }
      if (parent) {
        if (!dispatch) return true
        dispatch(convertList(state, parent, ordered, item).scrollIntoView())
        return true
      }
      return call(ctx, wrapInOrderedListCommand)
    }
  },
  TyporaBulletList: {
    shortcuts: ['Mod-Shift-]', 'Mod-Shift-}'],
    command: (ctx) => (state, dispatch) => {
      const ordered = orderedListSchema.type(ctx)
      const bullet = bulletListSchema.type(ctx)
      const item = listItemSchema.type(ctx)
      const parent = findParent(state.selection.$from, ordered) ?? findParent(state.selection.$from, bullet)
      if (parent?.node.type === bullet) {
        return call(ctx, liftListItemCommand)
      }
      if (parent) {
        if (!dispatch) return true
        dispatch(convertList(state, parent, bullet, item).scrollIntoView())
        return true
      }
      return call(ctx, wrapInBulletListCommand)
    }
  }
})

export function createTyporaKeymap() {
  return typoraShortcuts
}
