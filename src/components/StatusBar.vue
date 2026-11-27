<script setup>
defineProps({
  words: {
    type: Number,
    default: 0
  },
  lines: {
    type: Number,
    default: 0
  },
  readMinutes: {
    type: Number,
    default: 0
  },
  savedAt: {
    type: Number,
    default: null
  },
  saveFailed: {
    type: Boolean,
    default: false
  },
  sourceMode: {
    type: Boolean,
    default: false
  }
})

function formatSavedAt(timestamp) {
  return new Date(timestamp).toLocaleTimeString('zh-CN', { hour12: false })
}
</script>

<template>
  <footer
    class="flex h-8 shrink-0 items-center gap-4 border-t border-border px-4 text-xs text-muted-foreground"
  >
    <span>{{ words }} 字</span>
    <span>{{ lines }} 行</span>
    <span>{{ readMinutes > 0 ? `约 ${readMinutes} 分钟读完` : '空白文档' }}</span>
    <span class="flex-1" />
    <span v-if="saveFailed" class="text-destructive">
      文档过大，浏览器自动保存失败，请按 Ctrl/⌘+S 保存到文件
    </span>
    <span v-else>
      {{ savedAt ? `已自动保存 ${formatSavedAt(savedAt)}` : '本地自动保存已开启' }}
    </span>
    <span>{{ sourceMode ? '源码' : '所见即所得' }}</span>
  </footer>
</template>
