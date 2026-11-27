// 目标站内置插件：专注模式、打字机模式、选中格式工具条、插入时间戳。

function currentBlock() {
  const selection = window.getSelection()
  if (!selection || !selection.anchorNode) return null
  const node =
    selection.anchorNode instanceof Element
      ? selection.anchorNode
      : selection.anchorNode.parentElement
  return node?.closest('.ProseMirror > *') ?? null
}

const focusModePlugin = {
  id: 'focus-mode',
  name: '专注模式',
  description: '淡化光标之外的内容，专注当前段落',
  onLoad(api) {
    api.addStyle(`
      .crepe-host .milkdown .ProseMirror.moxie-focus > * {
        opacity: 0.32;
        transition: opacity 0.15s ease;
      }
    `)

    const activeStyle = document.createElement('style')
    activeStyle.dataset.moxiePlugin = 'focus-mode-active'
    document.head.appendChild(activeStyle)

    let currentEditor = null
    let activeIndex = 0
    let hadBlock = false
    let blurred = false

    const sync = (force = false) => {
      const editor = document.querySelector('.ProseMirror')
      if (!editor) {
        currentEditor = null
        activeIndex = 0
        hadBlock = false
        blurred = false
        activeStyle.textContent = ''
        return
      }

      const switchedEditor = editor !== currentEditor
      if (switchedEditor) {
        hadBlock = false
        blurred = false
      }
      currentEditor = editor

      const block = currentBlock()
      if (block && editor.contains(block)) {
        hadBlock = true
        blurred = false
        const index = [...editor.children].indexOf(block)
        if (index >= 0) activeIndex = index + 1
      } else if (force && hadBlock) {
        hadBlock = false
        blurred = true
        activeIndex = 0
      } else if (
        switchedEditor ||
        (!blurred && (!activeIndex || activeIndex > editor.children.length))
      ) {
        const firstVisible =
          [...editor.children].find((child) => {
            const rect = child.getBoundingClientRect()
            return rect.bottom > 0 && rect.top < window.innerHeight
          }) ?? editor.firstElementChild
        activeIndex = firstVisible ? [...editor.children].indexOf(firstVisible) + 1 : 0
      }

      editor.classList.toggle('moxie-focus', !blurred)
      activeStyle.textContent =
        !blurred && activeIndex
          ? `.crepe-host .milkdown .ProseMirror.moxie-focus > :nth-child(${activeIndex}) { opacity: 1; }`
          : ''
    }

    const handleSelectionChange = () => sync(true)
    const observer = new MutationObserver((records) => {
      if (document.querySelector('.ProseMirror') !== currentEditor || records.some((record) => record.target === currentEditor)) {
        activeIndex = 0
        sync()
      }
    })
    // 目标站挂载在 #root；当前 Vue 工程挂载在 #app，二者都监听才能立即生效。
    const root = document.querySelector('#root') ?? document.querySelector('#app')
    if (root) observer.observe(root, { childList: true, subtree: true })
    document.addEventListener('selectionchange', handleSelectionChange)
    sync()

    this._cleanup = () => {
      observer.disconnect()
      document.removeEventListener('selectionchange', handleSelectionChange)
      activeStyle.remove()
      currentEditor?.classList.remove('moxie-focus')
    }
  },
  onUnload() {
    this._cleanup?.()
  },
  _cleanup: undefined,
}

const typewriterModePlugin = {
  id: 'typewriter-mode',
  name: '打字机模式',
  description: '光标行自动保持在屏幕中央',
  onLoad() {
    let frame = 0
    const handleSelectionChange = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (window.getSelection()?.isCollapsed) {
          currentBlock()?.scrollIntoView({ block: 'center', behavior: 'smooth' })
        }
      })
    }
    document.addEventListener('selectionchange', handleSelectionChange)
    this._cleanup = () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('selectionchange', handleSelectionChange)
    }
  },
  onUnload() {
    this._cleanup?.()
  },
  _cleanup: undefined,
}

const selectionToolbarPlugin = {
  id: 'selection-toolbar',
  name: '选中格式工具条',
  description: '选中文字时显示快捷格式按钮',
  onLoad() {
    document.documentElement.classList.add('moxie-selection-toolbar-enabled')
  },
  onUnload() {
    document.documentElement.classList.remove('moxie-selection-toolbar-enabled')
  },
}

const insertTimestampPlugin = {
  id: 'insert-timestamp',
  name: '插入时间戳',
  description: '在光标处插入当前时间（Ctrl/⌘+Shift+T）',
  onLoad(api) {
    api.registerCommand({
      id: 'insert-timestamp',
      title: '插入当前时间',
      shortcut: 'Ctrl+Shift+T',
      run: () => {
        api.insertText(new Date().toLocaleString('zh-CN', { hour12: false }))
        api.notify('已插入当前时间')
      },
    })
  },
}

export const builtinPlugins = [
  focusModePlugin,
  typewriterModePlugin,
  selectionToolbarPlugin,
  insertTimestampPlugin,
]
