<script setup>
import { computed, ref, watch } from 'vue'
import { BookmarkPlus, CopyPlus, History, RotateCcw, Trash2 } from 'lucide-vue-next'
import BaseDialog from './BaseDialog.vue'
import UiButton from './ui/UiButton.vue'
import UiInput from './ui/UiInput.vue'
import {
  computeLineDiff,
  deleteSnapshot,
  listSnapshots,
  saveSnapshot
} from '../lib/snapshots.js'
import { relativeTime } from '../lib/markdown.js'
import { toast } from '../lib/toast.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  docId: { type: String, default: '' },
  docTitle: { type: String, default: '' },
  currentMarkdown: { type: String, default: '' }
})

const emit = defineEmits(['update:open', 'restore', 'duplicate-as-doc'])

const snapshots = ref([])
const selectedId = ref('')
const noteInput = ref('')
const viewMode = ref('diff') // 'diff' | 'content'
const loading = ref(false)

const selected = computed(() => snapshots.value.find((item) => item.id === selectedId.value) || null)

const diffLines = computed(() => {
  if (!selected.value) return []
  return computeLineDiff(selected.value.content, props.currentMarkdown)
})

const diffSummary = computed(() => {
  let added = 0
  let removed = 0
  for (const row of diffLines.value) {
    if (row.type === 'add') added += 1
    if (row.type === 'remove') removed += 1
  }
  return { added, removed }
})

async function reload() {
  if (!props.docId) return
  loading.value = true
  try {
    snapshots.value = await listSnapshots(props.docId)
    if (!snapshots.value.some((s) => s.id === selectedId.value)) {
      selectedId.value = snapshots.value[0]?.id || ''
    }
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.open, props.docId],
  ([open]) => {
    if (open) {
      noteInput.value = ''
      void reload()
    }
  }
)

async function createManualSnapshot() {
  if (!props.docId) return
  snapshots.value = await saveSnapshot(props.docId, props.currentMarkdown, {
    label: noteInput.value || '手动里程碑',
    auto: false
  })
  selectedId.value = snapshots.value[0]?.id || ''
  noteInput.value = ''
  toast.success('已保存版本快照')
}

async function removeItem(id) {
  snapshots.value = await deleteSnapshot(props.docId, id)
  if (selectedId.value === id) {
    selectedId.value = snapshots.value[0]?.id || ''
  }
}

async function restoreSelected() {
  if (!selected.value) return
  // 恢复前自动保存当前草稿，确保时光机 100% 无损
  await saveSnapshot(props.docId, props.currentMarkdown, {
    label: '恢复前自动备份',
    auto: true
  })
  emit('restore', selected.value.content)
  emit('update:open', false)
  toast.success(`已恢复到「${selected.value.label}」`)
}

function duplicateSelected() {
  if (!selected.value) return
  emit('duplicate-as-doc', {
    title: `${props.docTitle || '未命名文档'}（${selected.value.label}）`,
    markdown: selected.value.content
  })
  emit('update:open', false)
  toast.success('已另存为新文档')
}

function formatFullTime(ts) {
  return new Date(ts).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
}
</script>

<template>
  <BaseDialog
    :open="open"
    width-class="max-w-[960px]"
    max-width="960px"
    title="文档时光机 · 本地版本历史"
    description="所有版本安全保存在本地 IndexedDB。恢复前会自动备份当前稿件，支持逐行可视化对比。"
    @update:open="emit('update:open', $event)"
  >
    <!-- 新建手动快照栏 -->
    <div class="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/70 p-3">
      <UiInput
        class="flex-1"
        :model-value="noteInput"
        placeholder="输入版本备注（例如：初稿完成、微信终版定稿）"
        aria-label="版本快照备注"
        @update:model-value="noteInput = $event"
        @keydown.enter="createManualSnapshot"
      />
      <UiButton size="sm" @click="createManualSnapshot">
        <BookmarkPlus class="h-4 w-4" />
        保存当前快照
      </UiButton>
    </div>

    <div class="grid gap-3 md:grid-cols-[270px_1fr]">
      <!-- 左侧时间轴 -->
      <div class="flex max-h-[52vh] flex-col gap-1.5 overflow-y-auto rounded-xl border border-border bg-muted/20 p-2">
        <div
          v-if="!loading && snapshots.length === 0"
          class="flex h-48 flex-col items-center justify-center gap-2 px-4 text-center text-xs text-muted-foreground"
        >
          <History :size="24" class="opacity-45" />
          <span>还没有历史快照</span>
          <span>点击上方按钮立即保存一个里程碑版本</span>
        </div>

        <button
          v-for="item in snapshots"
          :key="item.id"
          type="button"
          :class="[
            'group flex flex-col gap-1 rounded-lg border px-3 py-2 text-left transition-all',
            selectedId === item.id
              ? 'border-foreground bg-background shadow-xs'
              : 'border-transparent bg-transparent hover:border-border hover:bg-background/70'
          ]"
          @click="selectedId = item.id"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="truncate text-xs font-semibold text-foreground">{{ item.label }}</span>
            <span
              class="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium"
              :class="item.auto ? 'bg-muted text-muted-foreground' : 'bg-foreground/10 text-foreground'"
            >
              {{ item.auto ? '自动' : '手动' }}
            </span>
          </div>
          <div class="flex items-center justify-between text-[11px] text-muted-foreground">
            <span :title="formatFullTime(item.createdAt)">{{ relativeTime(item.createdAt) }}</span>
            <div class="flex items-center gap-1.5">
              <span class="tabular-nums">{{ item.words }} 字</span>
              <span
                v-if="item.wordDelta !== 0"
                class="tabular-nums"
                :class="item.wordDelta > 0 ? 'text-emerald-600' : 'text-destructive'"
              >
                {{ item.wordDelta > 0 ? `+${item.wordDelta}` : item.wordDelta }}
              </span>
              <span
                role="button"
                tabindex="0"
                title="删除此快照"
                aria-label="删除此快照"
                class="ml-1 opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                @click.stop="removeItem(item.id)"
              >
                <Trash2 :size="12" />
              </span>
            </div>
          </div>
        </button>
      </div>

      <!-- 右侧差异对比 / 原文预览 -->
      <div class="flex max-h-[52vh] flex-col overflow-hidden rounded-xl border border-border bg-background">
        <div
          v-if="selected"
          class="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/30 px-3 py-2 text-xs"
        >
          <div class="flex items-center gap-2">
            <span class="font-medium text-foreground">{{ formatFullTime(selected.createdAt) }}</span>
            <span v-if="viewMode === 'diff'" class="text-muted-foreground">
              相对当前稿件：
              <span class="text-emerald-600">+{{ diffSummary.added }} 行</span> /
              <span class="text-destructive">-{{ diffSummary.removed }} 行</span>
            </span>
          </div>
          <div class="flex items-center gap-1 rounded-md border border-border bg-background p-0.5">
            <button
              type="button"
              :class="[
                'rounded px-2 py-0.5 text-[11px] font-medium',
                viewMode === 'diff' ? 'bg-foreground text-background' : 'text-muted-foreground'
              ]"
              @click="viewMode = 'diff'"
            >
              差异对比
            </button>
            <button
              type="button"
              :class="[
                'rounded px-2 py-0.5 text-[11px] font-medium',
                viewMode === 'content' ? 'bg-foreground text-background' : 'text-muted-foreground'
              ]"
              @click="viewMode = 'content'"
            >
              快照全文
            </button>
          </div>
        </div>

        <div v-if="!selected" class="flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground">
          选择左侧任意版本以查看对比详情
        </div>

        <div v-else-if="viewMode === 'diff'" class="flex-1 overflow-y-auto p-3 font-mono text-xs leading-6">
          <div
            v-for="(row, idx) in diffLines"
            :key="idx"
            :class="[
              'whitespace-pre-wrap break-words rounded px-2 py-0.5',
              row.type === 'add'
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : row.type === 'remove'
                  ? 'bg-destructive/12 text-destructive line-through'
                  : 'text-muted-foreground'
            ]"
          >
            <span class="mr-2 inline-block w-3 select-none opacity-70">
              {{ row.type === 'add' ? '+' : row.type === 'remove' ? '-' : ' ' }}
            </span>
            <span>{{ row.text || ' ' }}</span>
          </div>
        </div>

        <pre v-else class="flex-1 overflow-y-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-6 text-foreground">{{ selected.content }}</pre>
      </div>
    </div>

    <template #footer>
      <div class="ml-auto flex items-center gap-2">
        <UiButton variant="ghost" @click="emit('update:open', false)">关闭</UiButton>
        <UiButton variant="outline" :disabled="!selected" @click="duplicateSelected">
          <CopyPlus class="h-4 w-4" />
          另存为新文档
        </UiButton>
        <UiButton :disabled="!selected" @click="restoreSelected">
          <RotateCcw class="h-4 w-4" />
          恢复到此版本
        </UiButton>
      </div>
    </template>
  </BaseDialog>
</template>
