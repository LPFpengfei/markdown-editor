<script setup>
import { computed } from 'vue'
import { Check, Copy, Download, Monitor, RefreshCw, Smartphone } from 'lucide-vue-next'
import BaseDialog from './BaseDialog.vue'
import UiButton from './ui/UiButton.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  platformLabel: { type: String, required: true },
  html: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  copied: { type: Boolean, default: false },
  copying: { type: Boolean, default: false },
  device: {
    type: String,
    default: 'web',
    validator: (value) => ['web', 'mobile'].includes(value)
  }
})

const emit = defineEmits([
  'update:open',
  'update:device',
  'refresh',
  'confirm-export',
  'copy-rich'
])

const mobilePreviewOverrideCss = `<style id="sujian-mobile-preview-override">
  body {
    background: #ffffff !important;
    padding: 0 !important;
  }
  main {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 14px 16px 28px !important;
    box-sizing: border-box !important;
    min-height: 100vh;
  }
  #wenyan {
    background: transparent !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 8px 0 24px !important;
  }
</style>`

const previewHtml = computed(() => {
  if (!props.html) return ''
  if (props.device !== 'mobile') return props.html
  if (props.html.includes('id="sujian-mobile-preview-override"')) return props.html
  if (props.html.includes('</head>')) {
    return props.html.replace('</head>', `${mobilePreviewOverrideCss}</head>`)
  }
  return `${mobilePreviewOverrideCss}${props.html}`
})

function setOpen(value) {
  emit('update:open', value)
}

function setDevice(device) {
  emit('update:device', device)
}
</script>

<template>
  <BaseDialog
    :open="open"
    width-class="max-w-[1120px]"
    max-width="1120px"
    :title="`${platformLabel} 发布预览`"
    description="与真实发布效果 1:1 对齐，支持一键复制富文本直接粘贴到后台，或下载自包含 HTML 文件。"
    @update:open="setOpen"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
        <UiButton
          size="sm"
          :variant="device === 'web' ? 'secondary' : 'ghost'"
          aria-label="切换为网页预览"
          @click="setDevice('web')"
        >
          <Monitor class="h-4 w-4" />
          桌面 Web
        </UiButton>
        <UiButton
          size="sm"
          :variant="device === 'mobile' ? 'secondary' : 'ghost'"
          aria-label="切换为手机预览"
          @click="setDevice('mobile')"
        >
          <Smartphone class="h-4 w-4" />
          手机（375px）
        </UiButton>
      </div>

      <UiButton
        size="sm"
        variant="outline"
        :disabled="loading"
        aria-label="刷新预览"
        @click="emit('refresh')"
      >
        <RefreshCw class="h-4 w-4" :class="loading ? 'animate-spin' : ''" />
        刷新预览
      </UiButton>
    </div>

    <div class="flex items-center justify-center rounded-xl border border-border bg-muted/30 p-3 sm:p-4">
      <div
        v-if="loading"
        class="flex h-[min(58vh,560px)] w-full items-center justify-center text-sm text-muted-foreground"
      >
        正在渲染所见即所得预览...
      </div>

      <div
        v-else-if="error"
        class="flex h-[min(58vh,560px)] w-full items-center justify-center px-8 text-center text-sm text-destructive"
      >
        {{ error }}
      </div>

      <div
        v-else-if="device === 'mobile'"
        class="mx-auto flex h-[min(58vh,580px)] w-[375px] max-w-full flex-col overflow-hidden rounded-[34px] border-[8px] border-foreground/85 bg-white shadow-2xl"
      >
        <div class="flex shrink-0 items-center justify-between border-b border-black/5 bg-white px-5 py-2 text-[11px] font-medium text-neutral-600">
          <span>09:41</span>
          <span class="truncate font-semibold text-neutral-900">{{ platformLabel }}</span>
          <span>5G · 100%</span>
        </div>
        <iframe
          class="min-h-0 w-full flex-1 bg-white"
          :srcdoc="previewHtml"
          title="手机端导出预览"
          sandbox="allow-same-origin"
        />
      </div>

      <iframe
        v-else
        class="h-[min(58vh,560px)] w-full rounded-lg border border-border bg-white shadow-sm"
        :srcdoc="previewHtml"
        title="桌面端导出预览"
        sandbox="allow-same-origin"
      />
    </div>

    <template #footer>
      <div class="flex w-full flex-wrap items-center justify-between gap-2">
        <span class="text-xs text-muted-foreground">
          提示：复制富文本后，在{{ platformLabel }}编辑器中直接按 Ctrl/⌘+V 粘贴即可保留排版。
        </span>
        <div class="ml-auto flex items-center gap-2">
          <UiButton variant="ghost" aria-label="关闭预览" @click="setOpen(false)">
            关闭
          </UiButton>
          <UiButton
            variant="outline"
            :disabled="loading || !!error || !html"
            aria-label="导出当前预览 HTML"
            @click="emit('confirm-export')"
          >
            <Download class="h-4 w-4" />
            下载 HTML
          </UiButton>
          <UiButton
            :disabled="loading || copying || !!error || !html"
            aria-label="一键复制富文本"
            @click="emit('copy-rich')"
          >
            <Check v-if="copied" class="h-4 w-4" />
            <Copy v-else class="h-4 w-4" />
            {{ copied ? '已复制富文本' : `一键复制到${platformLabel}` }}
          </UiButton>
        </div>
      </div>
    </template>
  </BaseDialog>
</template>
