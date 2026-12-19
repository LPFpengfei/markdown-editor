<script setup>
import { nextTick, ref, watch } from 'vue'
import { Check, Copy, Download } from 'lucide-vue-next'
import BaseDialog from './BaseDialog.vue'
import UiButton from './ui/UiButton.vue'
import UiInput from './ui/UiInput.vue'
import UiSwitch from './ui/UiSwitch.vue'
import {
  SHARE_CARD_FORMATS,
  SHARE_CARD_SKINS,
  canvasToPngBlob,
  extractBestQuote,
  renderShareCardToCanvas
} from '../lib/shareCard.js'
import { copyImageBlobToClipboard } from '../lib/clipboard.js'
import { downloadBlob } from '../lib/markdown.js'
import { toast } from '../lib/toast.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  markdown: { type: String, default: '' },
  title: { type: String, default: '' }
})

const emit = defineEmits(['update:open'])

const canvasRef = ref(null)
const format = ref('xhs')
const skinId = ref('xuanzhi')
const author = ref('墨写创作者')
const customQuote = ref('')
const showDate = ref(true)
const showStats = ref(true)
const copied = ref(false)
const canvasSize = ref({ width: 750, height: 1000 })

function redraw() {
  if (!props.open || !canvasRef.value) return
  canvasSize.value = renderShareCardToCanvas(canvasRef.value, {
    markdown: props.markdown,
    title: props.title,
    format: format.value,
    skinId: skinId.value,
    author: author.value,
    customQuote: customQuote.value,
    showDate: showDate.value,
    showStats: showStats.value
  })
}

watch(
  () => props.open,
  async (open) => {
    if (!open) return
    customQuote.value = extractBestQuote(props.markdown)
    copied.value = false
    await nextTick()
    redraw()
  }
)

watch([format, skinId, author, customQuote, showDate, showStats, () => props.markdown], () => {
  redraw()
})

async function handleDownload() {
  if (!canvasRef.value) return
  try {
    const blob = await canvasToPngBlob(canvasRef.value)
    const suffix = format.value === 'xhs' ? '小红书卡片' : format.value === 'quote' ? '金句海报' : '高清长图'
    downloadBlob(`${props.title || '墨写文章'}-${suffix}.png`, blob, 'image/png')
    toast.success(`已下载 2x 高清${suffix}`)
  } catch (error) {
    toast.error('图片导出失败', {
      description: error instanceof Error ? error.message : '请稍后重试'
    })
  }
}

async function handleCopyImage() {
  if (!canvasRef.value) return
  try {
    const blob = await canvasToPngBlob(canvasRef.value)
    await copyImageBlobToClipboard(blob)
    copied.value = true
    toast.success('高清卡片已复制到剪贴板', { description: '可直接粘贴到微信、小红书或聊天窗口' })
    setTimeout(() => {
      copied.value = false
    }, 2200)
  } catch (error) {
    toast.error('复制图片失败', {
      description: error instanceof Error ? error.message : '请点击下载 PNG'
    })
  }
}
</script>

<template>
  <BaseDialog
    :open="open"
    width-class="max-w-[1040px]"
    max-width="1040px"
    title="分享长图与小红书卡片工坊"
    description="离线本地 2x Retina 渲染，一键生成小红书图文卡片、金句海报与高清文章长图。"
    @update:open="emit('update:open', $event)"
  >
    <div class="grid gap-4 lg:grid-cols-[310px_1fr]">
      <!-- 左侧定制控制 -->
      <div class="space-y-4">
        <div class="space-y-2">
          <div class="text-xs font-semibold text-muted-foreground">画幅格式</div>
          <div class="space-y-1.5">
            <button
              v-for="item in SHARE_CARD_FORMATS"
              :key="item.id"
              type="button"
              :class="[
                'flex w-full flex-col rounded-lg border px-3 py-2 text-left transition-all',
                format === item.id
                  ? 'border-foreground bg-muted/60 shadow-xs'
                  : 'border-border bg-background hover:border-muted-foreground'
              ]"
              @click="format = item.id"
            >
              <span class="text-xs font-semibold text-foreground">{{ item.label }}</span>
              <span class="mt-0.5 text-[11px] text-muted-foreground">{{ item.desc }}</span>
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <div class="text-xs font-semibold text-muted-foreground">视觉皮肤</div>
          <div class="grid grid-cols-2 gap-1.5">
            <button
              v-for="skin in SHARE_CARD_SKINS"
              :key="skin.id"
              type="button"
              :class="[
                'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-all',
                skinId === skin.id
                  ? 'border-foreground bg-background shadow-xs ring-1 ring-foreground/15'
                  : 'border-border bg-background/70 hover:border-muted-foreground'
              ]"
              @click="skinId = skin.id"
            >
              <span
                class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-black/15"
                :style="{ background: `linear-gradient(135deg, ${skin.bgStart}, ${skin.bgEnd})` }"
              >
                <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: skin.accent }" />
              </span>
              <span class="truncate text-xs font-medium text-foreground">{{ skin.label }}</span>
            </button>
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="space-y-1">
            <span class="text-xs font-medium text-muted-foreground">作者署名</span>
            <UiInput
              :model-value="author"
              placeholder="输入署名或专栏名称"
              aria-label="卡片作者署名"
              @update:model-value="author = $event"
            />
          </div>

          <div v-if="format === 'quote'" class="space-y-1">
            <span class="text-xs font-medium text-muted-foreground">海报金句内容</span>
            <textarea
              v-model="customQuote"
              rows="3"
              aria-label="海报金句内容"
              class="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs leading-relaxed text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              placeholder="输入或编辑摘录金句..."
            />
          </div>

          <div class="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <span class="text-xs text-foreground">显示日期印记</span>
            <UiSwitch :checked="showDate" aria-label="显示日期" @update:checked="showDate = $event" />
          </div>

          <div v-if="format !== 'quote'" class="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <span class="text-xs text-foreground">显示字数与阅读时长</span>
            <UiSwitch :checked="showStats" aria-label="显示统计" @update:checked="showStats = $event" />
          </div>
        </div>
      </div>

      <!-- 右侧实时 2x Canvas 预览 -->
      <div class="flex flex-col rounded-xl border border-border bg-muted/35 p-4">
        <div class="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>实时 2x 高清画布预览</span>
          <span class="tabular-nums">{{ canvasSize.width * 2 }} × {{ canvasSize.height * 2 }} px</span>
        </div>
        <div class="flex max-h-[58vh] flex-1 items-start justify-center overflow-y-auto rounded-lg">
          <canvas
            ref="canvasRef"
            class="h-auto max-w-full rounded-lg shadow-lg"
            :style="{ width: format === 'xhs' ? '366px' : format === 'quote' ? '440px' : '420px' }"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <div class="ml-auto flex items-center gap-2">
        <UiButton variant="ghost" @click="emit('update:open', false)">关闭</UiButton>
        <UiButton variant="outline" @click="handleCopyImage">
          <Check v-if="copied" class="h-4 w-4" />
          <Copy v-else class="h-4 w-4" />
          {{ copied ? '已复制图片' : '复制图片' }}
        </UiButton>
        <UiButton @click="handleDownload">
          <Download class="h-4 w-4" />
          下载 2x 高清 PNG
        </UiButton>
      </div>
    </template>
  </BaseDialog>
</template>
