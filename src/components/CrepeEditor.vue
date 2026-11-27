<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Crepe } from '@milkdown/crepe'
import { editorViewCtx, remarkStringifyOptionsCtx } from '@milkdown/kit/core'
import { highlightStyle } from './editor/codeHighlight'
import { markdownSyntaxPlugin } from './editor/markdownSyntax'
import { toolbarPointerDownPlugin } from './editor/toolbarPointerDown'
import { createTyporaKeymap, handleCodeMirrorTyporaShortcut } from './editor/typoraKeymap'
import { uploadImage } from '../lib/imagebed'

const props = defineProps({
  defaultValue: { type: String, default: '' }
})

const emit = defineEmits(['change'])

const hostRef = ref(null)
let crepe = null
let destroyed = false

onMounted(async () => {
  if (!hostRef.value) return
  const instance = new Crepe({
    root: hostRef.value,
    defaultValue: props.defaultValue,
    features: { [Crepe.Feature.Placeholder]: false },
    featureConfigs: {
      [Crepe.Feature.CodeMirror]: { theme: highlightStyle },
      [Crepe.Feature.ImageBlock]: {
        onUpload: uploadImage,
        inlineOnUpload: uploadImage,
        blockOnUpload: uploadImage,
        inlineUploadPlaceholderText: '粘贴图片，或点击上传',
        blockUploadPlaceholderText: '粘贴图片，或点击上传',
        blockCaptionPlaceholderText: '为图片添加说明'
      }
    }
  })
  // $prose/$useKeymap 只有在 Milkdown 插件执行时才会产出真正的 ProseMirror
  // 插件实例，因此必须交给 Editor.use() 在 create 前注册，不能手工读 .plugin()。
  instance.editor
    .config((ctx) => {
      ctx.update(remarkStringifyOptionsCtx, (options) => ({
        ...options,
        bullet: '*',
        rule: '*'
      }))
    })
    .use(markdownSyntaxPlugin)
    .use(toolbarPointerDownPlugin)
    .use(createTyporaKeymap())
  instance.on((listener) => {
    listener.markdownUpdated((_ctx, markdown) => {
      emit('change', markdown)
    })
  })
  crepe = instance
  await instance.create()
  if (destroyed) {
    await instance.destroy()
    return
  }
  emit('change', instance.getMarkdown())
})

onBeforeUnmount(() => {
  destroyed = true
  crepe?.destroy()
  crepe = null
})

function scrollToHeading(text) {
  const root = hostRef.value
  if (!root) return
  const target = text.trim()
  for (const heading of Array.from(root.querySelectorAll('h1,h2,h3,h4,h5,h6'))) {
    if ((heading.textContent || '').trim() !== target) continue
    const distance = Math.abs(heading.getBoundingClientRect().top)
    heading.scrollIntoView({
      behavior: distance > window.innerHeight * 2 ? 'auto' : 'smooth',
      block: 'center'
    })
    return
  }
}

function focus() {
  hostRef.value?.querySelector('.ProseMirror')?.focus()
}

function onKeydown(event) {
  if (crepe?.editor) handleCodeMirrorTyporaShortcut(crepe.editor, event)
}

function insertText(text) {
  const view = crepe?.editor?.ctx.get(editorViewCtx)
  if (!view) return
  view.dispatch(view.state.tr.insertText(text))
  view.focus()
}

defineExpose({ scrollToHeading, focus, insertText })
</script>

<template>
  <div ref="hostRef" class="crepe-host" @keydown.capture="onKeydown" />
</template>
