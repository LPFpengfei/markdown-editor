<script setup>
import { ChevronDown, ChevronRight, Folder, Pencil, Trash2 } from 'lucide-vue-next'
import { FilePlusCorner } from './icons.js'

/**
 * 侧栏文件夹行：折叠开关、名称、文档数量与 hover 操作。
 */
const props = defineProps({
  folder: { type: Object, required: true },
  count: { type: Number, default: 0 },
  collapsed: { type: Boolean, default: false },
  renaming: { type: Boolean, default: false }
})

const emit = defineEmits([
  'toggle',
  'new-doc',
  'start-rename',
  'rename',
  'delete'
])

function onKeydown(event) {
  if (event.key === 'Enter') emit('toggle')
}

function onRenameKeydown(event) {
  event.stopPropagation()
  if (event.key === 'Escape') {
    event.currentTarget.value = props.folder.name
    event.currentTarget.blur()
    return
  }
  if (event.key === 'Enter') event.currentTarget.blur()
}

function commitRename(event) {
  emit('rename', event.currentTarget.value)
}

function focusInput(element) {
  if (element) element.focus()
}
</script>

<template>
  <div
    role="button"
    tabindex="0"
    :aria-label="`文件夹：${folder.name}`"
    class="group flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
    @click="emit('toggle')"
    @keydown="onKeydown"
  >
    <ChevronRight v-if="collapsed" :size="13" />
    <ChevronDown v-else :size="13" />
    <Folder :size="13" />
    <input
      v-if="renaming"
      :ref="focusInput"
      :value="folder.name"
      aria-label="重命名文件夹"
      class="w-full rounded border border-border bg-background px-1.5 py-0.5 text-sm outline-none focus:border-foreground"
      @click.stop
      @keydown="onRenameKeydown"
      @blur="commitRename"
    />
    <span v-else class="min-w-0 flex-1 truncate">{{ folder.name }}</span>
    <span class="text-[10px] text-muted-foreground/70">{{ count }}</span>
    <span class="hidden gap-0.5 group-hover:flex group-focus-within:flex" @click.stop>
      <button
        type="button"
        title="在此文件夹中新建文档"
        :aria-label="`在${folder.name}中新建文档`"
        class="flex h-5 w-5 items-center justify-center rounded hover:text-foreground"
        @click="emit('new-doc')"
      >
        <FilePlusCorner :size="12" />
      </button>
      <button
        type="button"
        title="重命名文件夹"
        :aria-label="`重命名文件夹${folder.name}`"
        class="flex h-5 w-5 items-center justify-center rounded hover:text-foreground"
        @click="emit('start-rename')"
      >
        <Pencil :size="12" />
      </button>
      <button
        type="button"
        title="删除文件夹（文档移回未分组）"
        :aria-label="`删除文件夹${folder.name}`"
        class="flex h-5 w-5 items-center justify-center rounded hover:text-destructive"
        @click="emit('delete')"
      >
        <Trash2 :size="12" />
      </button>
    </span>
  </div>
</template>
