<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { ChevronDown, ChevronUp, Replace, X } from 'lucide-vue-next'

const props = defineProps({
  open: { type: Boolean, default: false },
  markdown: { type: String, default: '' }
})

const emit = defineEmits(['update:open', 'replace-content', 'focus-match'])

const findInputRef = ref(null)
const query = ref('')
const replacement = ref('')
const caseSensitive = ref(false)
const activeIdx = ref(0)

const matches = computed(() => {
  const q = query.value
  if (!q) return []
  const text = props.markdown || ''
  const needle = caseSensitive.value ? q : q.toLowerCase()
  const haystack = caseSensitive.value ? text : text.toLowerCase()
  const list = []
  let pos = 0
  while (pos <= haystack.length) {
    const found = haystack.indexOf(needle, pos)
    if (found < 0) break
    list.push({ start: found, end: found + q.length })
    pos = found + Math.max(1, q.length)
  }
  return list
})

watch(
  () => props.open,
  async (open) => {
    if (!open) return
    await nextTick()
    findInputRef.value?.focus()
    findInputRef.value?.select()
  }
)

watch(matches, (list) => {
  if (!list.length) activeIdx.value = 0
  else if (activeIdx.value >= list.length) activeIdx.value = 0
})

function step(delta) {
  if (!matches.value.length) return
  activeIdx.value = (activeIdx.value + delta + matches.value.length) % matches.value.length
  emit('focus-match', matches.value[activeIdx.value])
}

function replaceCurrent() {
  const match = matches.value[activeIdx.value]
  if (!match) return
  const next =
    props.markdown.slice(0, match.start) + replacement.value + props.markdown.slice(match.end)
  emit('replace-content', next)
}

function replaceAll() {
  if (!matches.value.length || !query.value) return
  const escaped = query.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(escaped, caseSensitive.value ? 'g' : 'gi')
  emit('replace-content', props.markdown.replace(re, replacement.value))
}
</script>

<template>
  <div
    v-if="open"
    role="region"
    aria-label="查找与替换"
    class="fixed right-5 top-14 z-40 w-[348px] max-w-[calc(100vw-24px)] rounded-xl border border-border bg-popover/95 p-3 text-popover-foreground shadow-xl backdrop-blur-md"
    @keydown.esc="emit('update:open', false)"
  >
    <div class="flex items-center gap-1.5">
      <input
        ref="findInputRef"
        v-model="query"
        type="text"
        placeholder="查找内容…"
        aria-label="查找内容"
        class="h-8 flex-1 rounded-md border border-input bg-background px-2.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
        @keydown.enter="step(1)"
      />
      <button
        type="button"
        title="区分大小写"
        aria-label="区分大小写"
        :aria-pressed="caseSensitive"
        :class="[
          'h-8 rounded-md border px-2 font-mono text-[11px] font-semibold transition-colors',
          caseSensitive
            ? 'border-foreground bg-foreground text-background'
            : 'border-border bg-background text-muted-foreground hover:text-foreground'
        ]"
        @click="caseSensitive = !caseSensitive"
      >
        Aa
      </button>
      <span class="min-w-[44px] text-center text-[11px] tabular-nums text-muted-foreground">
        {{ matches.length ? `${activeIdx + 1}/${matches.length}` : '0/0' }}
      </span>
      <button
        type="button"
        title="上一处"
        aria-label="上一处"
        :disabled="!matches.length"
        class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
        @click="step(-1)"
      >
        <ChevronUp :size="14" />
      </button>
      <button
        type="button"
        title="下一处"
        aria-label="下一处"
        :disabled="!matches.length"
        class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
        @click="step(1)"
      >
        <ChevronDown :size="14" />
      </button>
      <button
        type="button"
        title="关闭查找栏"
        aria-label="关闭查找栏"
        class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        @click="emit('update:open', false)"
      >
        <X :size="14" />
      </button>
    </div>

    <div class="mt-2 flex items-center gap-1.5">
      <input
        v-model="replacement"
        type="text"
        placeholder="替换为…"
        aria-label="替换为"
        class="h-8 flex-1 rounded-md border border-input bg-background px-2.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
        @keydown.enter="replaceCurrent"
      />
      <button
        type="button"
        :disabled="!matches.length"
        class="flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2 text-xs text-foreground transition-colors hover:bg-muted disabled:opacity-40"
        @click="replaceCurrent"
      >
        <Replace :size="12" />
        替换
      </button>
      <button
        type="button"
        :disabled="!matches.length"
        class="h-8 rounded-md bg-foreground px-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-40"
        @click="replaceAll"
      >
        全部
      </button>
    </div>
  </div>
</template>
