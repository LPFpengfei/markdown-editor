<script setup>
import { Folder, Pencil, Trash2 } from 'lucide-vue-next'
import { Ellipsis } from './icons.js'
import { relativeTime } from '../lib/markdown.js'
import UiDropdownMenu from './ui/UiDropdownMenu.vue'
import UiDropdownMenuTrigger from './ui/UiDropdownMenuTrigger.vue'
import UiDropdownMenuContent from './ui/UiDropdownMenuContent.vue'
import UiDropdownMenuItem from './ui/UiDropdownMenuItem.vue'
import UiDropdownMenuSub from './ui/UiDropdownMenuSub.vue'
import UiDropdownMenuSubTrigger from './ui/UiDropdownMenuSubTrigger.vue'
import UiDropdownMenuSubContent from './ui/UiDropdownMenuSubContent.vue'
import UiDropdownMenuSeparator from './ui/UiDropdownMenuSeparator.vue'

/**
 * 侧栏中的单个文档项：标题、相对时间、更多操作菜单。
 * 文件夹内与未分组共用同一份结构，只靠 indented 控制左内边距。
 */
const props = defineProps({
  doc: { type: Object, required: true },
  active: { type: Boolean, default: false },
  indented: { type: Boolean, default: false },
  renaming: { type: Boolean, default: false },
  folders: { type: Array, default: () => [] }
})

const emit = defineEmits([
  'select',
  'start-rename',
  'rename',
  'cancel-rename',
  'move',
  'delete'
])

function selectDoc() {
  if (props.renaming || props.active) return
  emit('select')
}

function onKeydown(event) {
  if (event.key === 'Enter') selectDoc()
}

function onRenameKeydown(event) {
  event.stopPropagation()
  if (event.key === 'Escape') {
    event.currentTarget.value = props.doc.title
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

function isUngrouped() {
  return !props.doc.folderId || !props.folders.some((folder) => folder.id === props.doc.folderId)
}
</script>

<template>
  <div
    role="button"
    tabindex="0"
    :aria-current="active ? 'true' : undefined"
    :class="[
      'group mb-0.5 cursor-pointer rounded-md py-1.5 pr-2 transition-colors',
      indented ? 'pl-7' : 'pl-3',
      active ? 'bg-muted' : 'hover:bg-muted/60'
    ]"
    @click="selectDoc"
    @keydown="onKeydown"
  >
    <input
      v-if="renaming"
      :ref="focusInput"
      :value="doc.title"
      aria-label="重命名文档"
      class="w-full rounded border border-border bg-background px-1.5 py-0.5 text-sm outline-none focus:border-foreground"
      @click.stop
      @keydown="onRenameKeydown"
      @blur="commitRename"
    />
    <div v-else class="flex items-center">
      <div class="min-w-0 flex-1 truncate text-sm" :title="doc.title">{{ doc.title }}</div>
      <UiDropdownMenu>
        <UiDropdownMenuTrigger as-child>
          <button
            type="button"
            title="更多操作"
            :aria-label="`${doc.title} 更多操作`"
            class="hidden h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground group-hover:flex group-focus-within:flex"
            @click.stop
          >
            <Ellipsis :size="13" />
          </button>
        </UiDropdownMenuTrigger>
        <UiDropdownMenuContent align="start" class="w-44" @click.stop>
          <UiDropdownMenuItem @select="emit('start-rename')">
            <Pencil class="mr-2" :size="13" />
            重命名
          </UiDropdownMenuItem>
          <UiDropdownMenuSub>
            <UiDropdownMenuSubTrigger>
              <Folder class="mr-2" :size="13" />
              移动到
            </UiDropdownMenuSubTrigger>
            <UiDropdownMenuSubContent>
              <UiDropdownMenuItem @select="emit('move', null)">
                未分组
                <span v-if="isUngrouped()" class="ml-auto">✓</span>
              </UiDropdownMenuItem>
              <UiDropdownMenuItem
                v-for="folder in folders"
                :key="folder.id"
                @select="emit('move', folder.id)"
              >
                {{ folder.name }}
                <span v-if="doc.folderId === folder.id" class="ml-auto">✓</span>
              </UiDropdownMenuItem>
            </UiDropdownMenuSubContent>
          </UiDropdownMenuSub>
          <UiDropdownMenuSeparator />
          <UiDropdownMenuItem
            class="text-destructive focus:text-destructive"
            @select="emit('delete')"
          >
            <Trash2 class="mr-2" :size="13" />
            删除
          </UiDropdownMenuItem>
        </UiDropdownMenuContent>
      </UiDropdownMenu>
    </div>
    <div class="mt-0.5 text-xs text-muted-foreground">{{ relativeTime(doc.updatedAt) }}</div>
  </div>
</template>
