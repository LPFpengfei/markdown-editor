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
      .crepe-host .milkdown .ProseMirror.sujian-focus > * {
        opacity: 0.32;
        transition: opacity 0.15s ease;
      }
    `)

    const activeStyle = document.createElement('style')
    activeStyle.dataset.sujianPlugin = 'focus-mode-active'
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

      editor.classList.toggle('sujian-focus', !blurred)
      activeStyle.textContent =
        !blurred && activeIndex
          ? `.crepe-host .milkdown .ProseMirror.sujian-focus > :nth-child(${activeIndex}) { opacity: 1; }`
          : ''
    }

    const handleSelectionChange = () => sync(true)
    const observer = new MutationObserver((records) => {
      if (document.querySelector('.ProseMirror') !== currentEditor || records.some((record) => record.target === currentEditor)) {
        activeIndex = 0
        sync()
      }
    })
    // 目标站挂载在 #root，插件只在真实编辑器根节点上生效。
    const root = document.querySelector('#root')
    if (root) observer.observe(root, { childList: true, subtree: true })
    document.addEventListener('selectionchange', handleSelectionChange)
    sync()

    this._cleanup = () => {
      observer.disconnect()
      document.removeEventListener('selectionchange', handleSelectionChange)
      activeStyle.remove()
      currentEditor?.classList.remove('sujian-focus')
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
    document.documentElement.classList.add('sujian-selection-toolbar-enabled')
  },
  onUnload() {
    document.documentElement.classList.remove('sujian-selection-toolbar-enabled')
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

const readingProgressPlugin = {
  id: 'reading-progress',
  name: '顶部阅读进度条',
  description: '在编辑区顶部显示 2px 极细实时滚动进度线',
  onLoad() {
    const bar = document.createElement('div')
    bar.dataset.sujianPlugin = 'reading-progress'
    bar.style.cssText =
      'position:fixed;top:0;left:0;height:2px;width:0%;z-index:45;pointer-events:none;background:hsl(var(--primary));opacity:0.75;transition:width 80ms linear;'
    document.body.appendChild(bar)

    let scroller = null
    const update = () => {
      const target = document.querySelector('[data-scroll-root]')
      if (!target) {
        bar.style.width = '0%'
        return
      }
      const max = target.scrollHeight - target.clientHeight
      const ratio = max > 0 ? Math.min(1, Math.max(0, target.scrollTop / max)) : 0
      bar.style.width = `${(ratio * 100).toFixed(1)}%`
    }

    const bind = () => {
      const next = document.querySelector('[data-scroll-root]')
      if (next === scroller) return
      scroller?.removeEventListener('scroll', update)
      scroller = next
      scroller?.addEventListener('scroll', update, { passive: true })
      update()
    }

    const observer = new MutationObserver(bind)
    const root = document.querySelector('#root')
    if (root) observer.observe(root, { childList: true, subtree: true })
    bind()

    this._cleanup = () => {
      observer.disconnect()
      scroller?.removeEventListener('scroll', update)
      bar.remove()
    }
  },
  onUnload() {
    this._cleanup?.()
  },
  _cleanup: undefined
}

export const builtinPlugins = [
  focusModePlugin,
  typewriterModePlugin,
  selectionToolbarPlugin,
  insertTimestampPlugin,
  readingProgressPlugin
]
