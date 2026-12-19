<script setup>
import { computed, ref } from 'vue'
import { History, Sparkles, Target } from 'lucide-vue-next'

const props = defineProps({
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
  },
  styleLabel: {
    type: String,
    default: '纸墨'
  },
  styleAccent: {
    type: String,
    default: ''
  },
  wordGoal: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['open-theme', 'open-inspector', 'open-history', 'update-goal'])

const editingGoal = ref(false)
const goalDraft = ref(1500)

const goalPercent = computed(() => {
  if (!props.wordGoal || props.wordGoal <= 0) return 0
  return Math.min(100, Math.round((props.words / props.wordGoal) * 100))
})

function formatSavedAt(timestamp) {
  return new Date(timestamp).toLocaleTimeString('zh-CN', { hour12: false })
}

function startGoalEdit() {
  goalDraft.value = props.wordGoal || 1500
  editingGoal.value = true
}

function commitGoal(value) {
  const num = Math.max(0, Math.min(100_000, Math.round(Number(value) || 0)))
  emit('update-goal', num)
  editingGoal.value = false
}
</script>

<template>
  <footer
    class="relative flex h-8 shrink-0 items-center gap-3 border-t border-border px-4 text-xs text-muted-foreground"
  >
    <span class="tabular-nums">{{ words }} 字</span>
    <span class="tabular-nums">{{ lines }} 行</span>
    <span>{{ readMinutes > 0 ? `约 ${readMinutes} 分钟读完` : '空白文档' }}</span>

    <!-- 写作目标进度微胶囊 -->
    <div class="relative hidden sm:flex sm:items-center">
      <button
        type="button"
        title="点击设置本篇写作字数目标"
        class="flex items-center gap-1.5 rounded-full border border-transparent px-2 py-0.5 transition-colors hover:border-border hover:bg-muted/60 hover:text-foreground"
        @click="startGoalEdit"
      >
        <Target :size="12" :class="goalPercent >= 100 ? 'text-emerald-600' : ''" />
        <template v-if="wordGoal > 0">
          <span class="tabular-nums" :class="goalPercent >= 100 ? 'font-medium text-emerald-600' : ''">
            {{ goalPercent }}% ({{ words }}/{{ wordGoal }})
          </span>
          <span class="h-1.5 w-12 overflow-hidden rounded-full bg-muted">
            <span
              class="block h-full rounded-full transition-all duration-300"
              :class="goalPercent >= 100 ? 'bg-emerald-500' : 'bg-foreground/70'"
              :style="{ width: `${goalPercent}%` }"
            />
          </span>
        </template>
        <span v-else>设字数目标</span>
      </button>

      <div
        v-if="editingGoal"
        class="absolute bottom-8 left-0 z-40 flex items-center gap-1.5 rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-lg"
      >
        <button
          v-for="preset in [800, 1500, 3000]"
          :key="preset"
          type="button"
          class="rounded border border-border px-1.5 py-0.5 text-[11px] hover:bg-muted"
          @click="commitGoal(preset)"
        >
          {{ preset }}
        </button>
        <input
          v-model.number="goalDraft"
          type="number"
          min="0"
          step="100"
          aria-label="自定义字数目标"
          class="h-6 w-16 rounded border border-input bg-background px-1.5 text-[11px] text-foreground outline-none"
          @keydown.enter="commitGoal(goalDraft)"
          @keydown.esc="editingGoal = false"
        />
        <button
          type="button"
          class="rounded bg-foreground px-2 py-0.5 text-[11px] text-background"
          @click="commitGoal(goalDraft)"
        >
          定
        </button>
        <button
          v-if="wordGoal > 0"
          type="button"
          class="rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-destructive"
          @click="commitGoal(0)"
        >
          清
        </button>
      </div>
    </div>

    <span class="flex-1" />

    <!-- 快捷风格徽章 + 体检 + 时光机 -->
    <button
      type="button"
      title="点击打开主题排版工坊"
      class="hidden items-center gap-1.5 rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] text-foreground/85 transition-colors hover:bg-muted md:flex"
      @click="emit('open-theme')"
    >
      <span
        v-if="styleAccent"
        class="h-1.5 w-1.5 rounded-full"
        :style="{ backgroundColor: styleAccent }"
      />
      <span>{{ styleLabel }}</span>
    </button>

    <button
      type="button"
      title="排版润色与发布前体检"
      class="hidden items-center gap-1 rounded px-1.5 py-0.5 transition-colors hover:bg-muted hover:text-foreground lg:flex"
      @click="emit('open-inspector')"
    >
      <Sparkles :size="12" />
      <span>体检润色</span>
    </button>

    <button
      type="button"
      title="打开文档时光机（历史快照与 Diff）"
      class="hidden items-center gap-1 rounded px-1.5 py-0.5 transition-colors hover:bg-muted hover:text-foreground lg:flex"
      @click="emit('open-history')"
    >
      <History :size="12" />
      <span>时光机</span>
    </button>

    <span v-if="saveFailed" class="text-destructive">
      文档过大，浏览器自动保存失败，请按 Ctrl/⌘+S 保存到文件
    </span>
    <span v-else class="hidden sm:inline">
      {{ savedAt ? `已自动保存 ${formatSavedAt(savedAt)}` : '本地自动保存已开启' }}
    </span>
    <span>{{ sourceMode ? '源码' : '所见即所得' }}</span>
  </footer>
</template>
