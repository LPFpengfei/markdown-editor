import { Plugin } from '@milkdown/kit/prose/state'
import { $prose } from '@milkdown/kit/utils'

/**
 * 目标站用这层逻辑避免「按下鼠标准备选择文字」时浮动工具条闪烁：
 * 指针按下先隐藏，指针抬起后再按选区决定是否显示。
 */
export const toolbarPointerDownPlugin = $prose(
  () =>
    new Plugin({
      view(view) {
    const milkdown = view.dom.closest('.milkdown')
    let pointerDown = false
    let frame = 0

    const hide = () => {
      const toolbar = milkdown?.querySelector('.milkdown-toolbar')
      if (toolbar) toolbar.dataset.show = 'false'
    }

    const refresh = () => {
      const { doc, selection } = view.state
      const hasText = !selection.empty && doc.textBetween(selection.from, selection.to).length > 0
      if (!pointerDown && !hasText) hide()
    }

    const onPointerDown = (event) => {
      if (event.button !== 0) return
      cancelAnimationFrame(frame)
      pointerDown = true
      milkdown?.classList.add('sujian-toolbar-pointer-down')
      hide()
    }

    const onPointerUp = () => {
      if (!pointerDown) return
      pointerDown = false
      frame = requestAnimationFrame(() => {
        if (document.getSelection()?.isCollapsed) hide()
        else refresh()
        milkdown?.classList.remove('sujian-toolbar-pointer-down')
      })
    }

    const onSelectionChange = () => {
      if (document.getSelection()?.isCollapsed) hide()
      else refresh()
    }

    view.dom.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('pointerup', onPointerUp, true)
    window.addEventListener('pointercancel', onPointerUp, true)
    document.addEventListener('selectionchange', onSelectionChange)
    refresh()

        return {
          update: refresh,
          destroy: () => {
            cancelAnimationFrame(frame)
            view.dom.removeEventListener('pointerdown', onPointerDown, true)
            window.removeEventListener('pointerup', onPointerUp, true)
            window.removeEventListener('pointercancel', onPointerUp, true)
            document.removeEventListener('selectionchange', onSelectionChange)
            milkdown?.classList.remove('sujian-toolbar-pointer-down')
          }
        }
      }
    })
)
