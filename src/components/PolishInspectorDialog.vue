<script setup>
import { computed, ref, watch } from 'vue'
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Wand2
} from 'lucide-vue-next'
import BaseDialog from './BaseDialog.vue'
import UiButton from './ui/UiButton.vue'
import UiSwitch from './ui/UiSwitch.vue'
import { inspectArticleForPublish, polishMarkdown } from '../lib/typography.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  markdown: { type: String, default: '' },
  title: { type: String, default: '' },
  initialTab: { type: String, default: 'inspect' }
})

const emit = defineEmits(['update:open', 'apply-markdown', 'jump-heading'])

const activeTab = ref(props.initialTab || 'inspect')
const options = ref({
  panguSpacing: true,
  headingSpacing: true,
  punctuation: true,
  blankLines: true
})

watch(
  () => props.open,
  (open) => {
    if (open) activeTab.value = props.initialTab || 'inspect'
  }
)

const report = computed(() => inspectArticleForPublish(props.markdown, props.title))
const polishResult = computed(() => polishMarkdown(props.markdown, options.value))

const scoreTone = computed(() => {
  const s = report.value.score
  if (s >= 88) return { label: '极佳 · 可直接发布', color: '#059669' }
  if (s >= 70) return { label: '良好 · 略有优化空间', color: '#d97706' }
  return { label: '建议优化后再发布', color: '#dc2626' }
})

const polishRuleList = [
  { key: 'panguSpacing', label: '中英文与数字自动盘古空格', desc: '如「使用Markdown编写100篇」→「使用 Markdown 编写 100 篇」（自动跳过代码块与公式）' },
  { key: 'headingSpacing', label: '修复标题标记空格', desc: '自动修正「##标题」为标准「## 标题」' },
  { key: 'punctuation', label: '中文全角标点规范化', desc: '将紧贴中文的半角逗号、感叹号、问号、分号转为全角标点' },
  { key: 'blankLines', label: '清理多余空行与行尾空白', desc: '收敛连续 3 行以上空行为单空行，保持干净源码' }
]

function applyPolish() {
  if (!polishResult.value.changed) return
  emit('apply-markdown', polishResult.value.result)
  emit('update:open', false)
}

function handleItemAction(item) {
  if (item.action === 'polish') {
    activeTab.value = 'polish'
    return
  }
  if (item.jumpHeading) {
    emit('jump-heading', item.jumpHeading)
    emit('update:open', false)
  }
}
</script>

<template>
  <BaseDialog
    :open="open"
    width-class="max-w-[820px]"
    max-width="820px"
    title="排版润色与发布体检"
    description="离线智能检查文章可读性、模拟平台信息流展现，并一键规范中英文排版细节。"
    @update:open="emit('update:open', $event)"
  >
    <div class="flex items-center gap-1 rounded-lg border border-border bg-muted/50 p-1">
      <button
        type="button"
        :class="[
          'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all',
          activeTab === 'inspect'
            ? 'bg-background text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground'
        ]"
        @click="activeTab = 'inspect'"
      >
        <Sparkles :size="15" />
        发布前体检仪（{{ report.score }} 分）
      </button>
      <button
        type="button"
        :class="[
          'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all',
          activeTab === 'polish'
            ? 'bg-background text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground'
        ]"
        @click="activeTab = 'polish'"
      >
        <Wand2 :size="15" />
        一键排版润色
        <span
          v-if="polishResult.totalChanges > 0"
          class="rounded-full bg-foreground px-1.5 py-0.5 text-[10px] leading-none text-background"
        >
          {{ polishResult.totalChanges }}
        </span>
      </button>
    </div>

    <!-- ================= Tab 1: 发布前体检仪 ================= -->
    <div v-if="activeTab === 'inspect'" class="space-y-4">
      <div class="grid gap-3 sm:grid-cols-[180px_1fr]">
        <!-- 健康分仪表盘 -->
        <div class="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-4 text-center">
          <div
            class="flex h-20 w-20 items-center justify-center rounded-full border-4 text-2xl font-bold tabular-nums"
            :style="{ borderColor: scoreTone.color, color: scoreTone.color }"
          >
            {{ report.score }}
          </div>
          <div class="mt-2.5 text-xs font-semibold text-foreground">{{ scoreTone.label }}</div>
          <div class="mt-1 text-[11px] text-muted-foreground">
            {{ report.metrics.words }} 字 · 约 {{ report.metrics.readMinutes }} 分钟读完
          </div>
        </div>

        <!-- 平台信息流卡片实时模拟 -->
        <div class="flex flex-col justify-between gap-2.5 rounded-xl border border-border bg-muted/30 p-3.5">
          <div class="text-xs font-semibold text-muted-foreground">公众号 / 头条信息流展现模拟</div>
          <div class="rounded-lg border border-border bg-background p-3 shadow-xs">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <div class="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                  {{ report.title }}
                </div>
                <p class="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {{ report.summary }}
                </p>
              </div>
              <div class="flex h-14 w-20 shrink-0 items-center justify-center rounded-md bg-muted text-[11px] font-medium text-muted-foreground">
                封面图
              </div>
            </div>
            <div class="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
              <span>墨写专栏</span>
              <span>{{ report.metrics.headings }} 个小节</span>
              <span>{{ report.metrics.paragraphs }} 个自然段</span>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-2 text-center">
            <div class="rounded-md border border-border/70 bg-background py-1.5">
              <div class="text-sm font-semibold tabular-nums">{{ report.metrics.headings }}</div>
              <div class="text-[11px] text-muted-foreground">标题</div>
            </div>
            <div class="rounded-md border border-border/70 bg-background py-1.5">
              <div class="text-sm font-semibold tabular-nums">{{ report.metrics.codeBlocks }}</div>
              <div class="text-[11px] text-muted-foreground">代码块</div>
            </div>
            <div class="rounded-md border border-border/70 bg-background py-1.5">
              <div class="text-sm font-semibold tabular-nums">{{ report.metrics.formulas }}</div>
              <div class="text-[11px] text-muted-foreground">公式</div>
            </div>
            <div class="rounded-md border border-border/70 bg-background py-1.5">
              <div class="text-sm font-semibold tabular-nums">{{ report.metrics.images }}</div>
              <div class="text-[11px] text-muted-foreground">图片</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 逐项体检明细 -->
      <div class="max-h-[290px] space-y-2 overflow-y-auto pr-1">
        <div
          v-for="(item, idx) in report.items"
          :key="idx"
          class="flex items-start justify-between gap-3 rounded-lg border border-border bg-background px-3.5 py-2.5"
        >
          <div class="flex items-start gap-2.5">
            <CheckCircle2
              v-if="item.level === 'pass'"
              :size="16"
              class="mt-0.5 shrink-0 text-emerald-600"
            />
            <AlertTriangle
              v-else-if="item.level === 'warn'"
              :size="16"
              class="mt-0.5 shrink-0 text-amber-600"
            />
            <Lightbulb
              v-else
              :size="16"
              class="mt-0.5 shrink-0 text-blue-600"
            />
            <div>
              <div class="text-sm font-medium text-foreground">{{ item.title }}</div>
              <div class="mt-0.5 text-xs leading-5 text-muted-foreground">{{ item.detail }}</div>
            </div>
          </div>

          <UiButton
            v-if="item.action === 'polish' || item.jumpHeading"
            size="sm"
            variant="outline"
            class="shrink-0"
            @click="handleItemAction(item)"
          >
            {{ item.action === 'polish' ? '去润色' : '定位' }}
          </UiButton>
        </div>
      </div>
    </div>

    <!-- ================= Tab 2: 一键排版润色 ================= -->
    <div v-else class="space-y-4">
      <div class="grid gap-2 sm:grid-cols-2">
        <div
          v-for="rule in polishRuleList"
          :key="rule.key"
          class="flex items-start justify-between gap-3 rounded-lg border border-border bg-card/70 p-3"
        >
          <div class="min-w-0">
            <div class="text-xs font-semibold text-foreground">{{ rule.label }}</div>
            <div class="mt-0.5 text-[11px] leading-4 text-muted-foreground">{{ rule.desc }}</div>
          </div>
          <UiSwitch
            :checked="options[rule.key]"
            :aria-label="rule.label"
            @update:checked="options[rule.key] = $event"
          />
        </div>
      </div>

      <div class="rounded-xl border border-border bg-muted/25 p-3">
        <div class="mb-2 flex items-center justify-between text-xs">
          <span class="font-medium text-foreground">变更差异预览</span>
          <span class="text-muted-foreground">
            {{
              polishResult.changed
                ? `共检测出 ${polishResult.diffLines.length} 行可优化（中英空格 ${polishResult.stats.panguCount}、标点 ${polishResult.stats.punctuationCount}、标题 ${polishResult.stats.headingCount}、空白 ${polishResult.stats.blankLineCount}）`
                : '当前文档排版已非常整洁，无需调整'
            }}
          </span>
        </div>

        <div
          v-if="!polishResult.changed"
          class="flex h-36 items-center justify-center rounded-lg border border-dashed border-border bg-background text-sm text-muted-foreground"
        >
          这篇文档已经符合中文优雅排版规范
        </div>

        <div
          v-else
          class="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-border bg-background p-2.5 font-mono text-xs"
        >
          <div
            v-for="diff in polishResult.diffLines"
            :key="diff.lineNo"
            class="space-y-1 border-b border-border/50 pb-2 last:border-b-0 last:pb-0"
          >
            <div class="text-[10px] text-muted-foreground">第 {{ diff.lineNo }} 行</div>
            <div class="rounded bg-destructive/10 px-2 py-1 text-destructive line-through">
              - {{ diff.before || '（空行）' }}
            </div>
            <div class="rounded bg-emerald-500/10 px-2 py-1 text-emerald-700 dark:text-emerald-400">
              + {{ diff.after || '（空行）' }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="ml-auto flex items-center gap-2">
        <UiButton variant="ghost" @click="emit('update:open', false)">关闭</UiButton>
        <UiButton
          v-if="activeTab === 'polish'"
          :disabled="!polishResult.changed"
          @click="applyPolish"
        >
          <Wand2 class="h-4 w-4" />
          应用 {{ polishResult.totalChanges }} 处润色
        </UiButton>
      </div>
    </template>
  </BaseDialog>
</template>
