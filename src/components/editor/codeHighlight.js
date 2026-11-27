import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

/**
 * 目标站使用 GitHub 配色的 HighlightStyle，颜色全部映射到 CSS 变量，
 * 这样代码块的浅色/深色切换与主题编辑器可以共用同一份 token。
 */
const githubHighlightStyle = HighlightStyle.define([
  { tag: t.keyword, color: 'var(--code-syntax-keyword)' },
  { tag: [t.comment, t.meta, t.processingInstruction], color: 'var(--code-syntax-comment)' },
  {
    tag: [t.string, t.character, t.escape, t.special(t.string), t.regexp],
    color: 'var(--code-syntax-string)'
  },
  { tag: [t.number, t.bool, t.atom, t.null], color: 'var(--code-syntax-number)' },
  {
    tag: [t.propertyName, t.attributeName, t.definition(t.propertyName)],
    color: 'var(--code-syntax-property)'
  },
  {
    tag: [t.typeName, t.className, t.namespace, t.annotation, t.modifier],
    color: 'var(--code-syntax-type)'
  },
  { tag: [t.operator, t.operatorKeyword], color: 'var(--code-syntax-operator)' },
  {
    tag: [
      t.variableName,
      t.definition(t.name),
      t.local(t.variableName),
      t.special(t.variableName),
      t.macroName
    ],
    color: 'var(--code-syntax-variable)'
  },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: 'var(--code-syntax-function)'
  },
  { tag: [t.url, t.link], color: 'var(--code-syntax-string)', textDecoration: 'underline' },
  { tag: t.heading, color: 'var(--code-syntax-function)', fontWeight: 'bold' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strong, fontWeight: 'bold' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: t.invalid, color: 'var(--code-syntax-invalid)' }
])

// Crepe 的 CodeMirror theme 接收的是 Extension，HighlightStyle 只是描述符，
// 必须包一层 syntaxHighlighting，否则 EditorState 会抛
// "Unrecognized extension value in extension set" 导致代码块无法初始化。
export const highlightStyle = syntaxHighlighting(githubHighlightStyle)
