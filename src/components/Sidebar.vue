<script setup>
import { computed, ref } from 'vue'
import { FilePlusCorner, Folder, FolderPlus, LayoutTemplate, Search, X } from 'lucide-vue-next'
import SidebarDocItem from './SidebarDocItem.vue'
import SidebarFolderItem from './SidebarFolderItem.vue'

/**
 * 侧栏：文档列表（含文件夹分组、快速搜索与模板入口）与大纲。
 */
const props = defineProps({
  open: { type: Boolean, default: true },
  docs: { type: Array, default: () => [] },
  folders: { type: Array, default: () => [] },
  currentId: { type: String, default: '' },
  collapsedFolders: { type: Set, default: () => new Set() },
  outline: { type: Array, default: () => [] },
  renamingDocId: { type: String, default: null },
  renamingFolderId: { type: String, default: null },
  creatingFolder: { type: Boolean, default: false }
})

const emit = defineEmits([
  'toggle-folder',
  'start-create-folder',
  'create-folder',
  'cancel-create-folder',
  'new-doc',
  'open-templates',
  'select',
  'start-rename-doc',
  'rename-doc',
  'cancel-rename-doc',
  'move-doc',
  'delete-doc',
  'start-rename-folder',
  'rename-folder',
  'cancel-rename-folder',
  'delete-folder',
  'jump-heading'
])

const activeTab = ref('docs')
const searchQuery = ref('')

const filteredDocs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.docs
  return props.docs.filter((doc) => (doc.title || '').toLowerCase().includes(q))
})

function docsInFolder(folderId) {
  return filteredDocs.value.filter((doc) => doc.folderId === folderId)
}

function ungroupedDocs() {
  return filteredDocs.value.filter(
    (doc) => !doc.folderId || !props.folders.some((folder) => folder.id === doc.folderId)
  )
}

function focusInput(element) {
  if (element) element.focus()
}

function commitFolderCreate(event) {
  const name = event.currentTarget.value.trim()
  if (name) emit('create-folder', name)
  else emit('cancel-create-folder')
}

function onFolderCreateKeydown(event) {
  if (event.key === 'Escape') {
    event.currentTarget.value = ''
    event.currentTarget.blur()
    return
  }
  if (event.key === 'Enter') event.currentTarget.blur()
}

function onOutlineClick(item) {
  emit('jump-heading', { text: item.text, line: item.line })
}
</script>

<template>
  <aside
    :class="[
      'flex w-0 flex-col overflow-hidden border-border bg-background transition-[width] duration-200 ease-out',
      open ? 'w-64 min-w-64 border-r' : 'border-r-0'
    ]"
    :aria-hidden="!open"
  >
    <div class="flex h-12 shrink-0 items-center gap-1 border-b border-border px-2">
      <button
        type="button"
        :aria-pressed="activeTab === 'docs'"
        :class="[
          'rounded-md px-2.5 py-1 text-xs font-medium tracking-widest transition-colors',
          activeTab === 'docs'
            ? 'bg-muted text-foreground'
            : 'text-muted-foreground hover:text-foreground'
        ]"
        @click="activeTab = 'docs'"
      >
        文档
      </button>
      <button
        type="button"
        :aria-pressed="activeTab === 'outline'"
        :class="[
          'rounded-md px-2.5 py-1 text-xs font-medium tracking-widest transition-colors',
          activeTab === 'outline'
            ? 'bg-muted text-foreground'
            : 'text-muted-foreground hover:text-foreground'
        ]"
        @click="activeTab = 'outline'"
      >
        大纲
      </button>
      <span v-if="activeTab === 'docs'" class="ml-auto flex items-center gap-0.5">
        <button
          type="button"
          title="从模板新建"
          aria-label="从模板新建"
          class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          @click="emit('open-templates')"
        >
          <LayoutTemplate :size="15" />
        </button>
        <button
          type="button"
          title="新建文件夹"
          aria-label="新建文件夹"
          class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          @click="emit('start-create-folder')"
        >
          <FolderPlus :size="15" />
        </button>
        <button
          type="button"
          title="新建文档"
          aria-label="新建文档"
          class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          @click="emit('new-doc')"
        >
          <FilePlusCorner :size="15" />
        </button>
      </span>
    </div>

    <nav v-if="activeTab === 'docs'" class="flex-1 overflow-y-auto px-2 py-2" aria-label="文档列表">
      <div
        v-if="docs.length > 1"
        class="mb-2 flex h-8 items-center gap-1.5 rounded-md border border-border/70 bg-muted/35 px-2 text-muted-foreground focus-within:border-foreground/50 focus-within:bg-background"
      >
        <Search :size="13" class="shrink-0" />
        <input
          v-model="searchQuery"
          type="text"
          aria-label="搜索文档"
          placeholder="搜索文档…"
          class="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground/65"
        />
        <button
          v-if="searchQuery"
          type="button"
          aria-label="清除搜索"
          class="hover:text-foreground"
          @click="searchQuery = ''"
        >
          <X :size="12" />
        </button>
      </div>

      <div
        v-if="creatingFolder"
        class="mb-1 flex h-8 items-center gap-1.5 rounded-md bg-muted/50 px-2 text-muted-foreground"
      >
        <Folder :size="13" />
        <input
          :ref="focusInput"
          aria-label="新文件夹名称"
          placeholder="文件夹名称"
          class="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
          @keydown="onFolderCreateKeydown"
          @blur="commitFolderCreate"
        />
      </div>

      <section v-for="folder in folders" :key="folder.id" class="mb-1">
        <SidebarFolderItem
          :folder="folder"
          :count="docsInFolder(folder.id).length"
          :collapsed="collapsedFolders.has(folder.id)"
          :renaming="renamingFolderId === folder.id"
          @toggle="emit('toggle-folder', folder.id)"
          @new-doc="emit('new-doc', folder.id)"
          @start-rename="emit('start-rename-folder', folder.id)"
          @rename="emit('rename-folder', folder.id, $event)"
          @delete="emit('delete-folder', folder)"
        />
        <template v-if="!collapsedFolders.has(folder.id)">
          <SidebarDocItem
            v-for="doc in docsInFolder(folder.id)"
            :key="doc.id"
            :doc="doc"
            :active="doc.id === currentId"
            :indented="true"
            :renaming="renamingDocId === doc.id"
            :folders="folders"
            @select="emit('select', doc.id)"
            @start-rename="emit('start-rename-doc', doc.id)"
            @rename="emit('rename-doc', doc.id, $event)"
            @cancel-rename="emit('cancel-rename-doc')"
            @move="emit('move-doc', doc.id, $event)"
            @delete="emit('delete-doc', doc.id)"
          />
        </template>
      </section>

      <div
        v-if="folders.length > 0 && ungroupedDocs().length > 0"
        class="px-3 pb-1 pt-2 text-[10px] font-medium tracking-widest text-muted-foreground/70"
      >
        未分组
      </div>
      <SidebarDocItem
        v-for="doc in ungroupedDocs()"
        :key="doc.id"
        :doc="doc"
        :active="doc.id === currentId"
        :indented="folders.length > 0"
        :renaming="renamingDocId === doc.id"
        :folders="folders"
        @select="emit('select', doc.id)"
        @start-rename="emit('start-rename-doc', doc.id)"
        @rename="emit('rename-doc', doc.id, $event)"
        @cancel-rename="emit('cancel-rename-doc')"
        @move="emit('move-doc', doc.id, $event)"
        @delete="emit('delete-doc', doc.id)"
      />
    </nav>

    <nav v-else class="flex-1 overflow-y-auto px-2 py-2" aria-label="文档大纲">
      <p v-if="outline.length === 0" class="px-3 py-2 text-sm text-muted-foreground">
        本文档还没有标题。输入 <code class="rounded bg-muted px-1"># 标题</code> 开始构建大纲。
      </p>
      <button
        v-for="(item, index) in outline"
        :key="`${item.line}-${index}`"
        type="button"
        :title="item.text"
        :style="{ paddingLeft: `${12 + (item.level - 1) * 14}px` }"
        class="block w-full truncate rounded-md px-3 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
        @click="onOutlineClick(item)"
      >
        {{ item.text }}
      </button>
    </nav>
  </aside>
</template>
