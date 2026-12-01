<script setup>
import { computed } from 'vue'
import { Monitor, RefreshCw, Smartphone } from 'lucide-vue-next'
import BaseDialog from './BaseDialog.vue'
import UiButton from './ui/UiButton.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  platformLabel: { type: String, required: true },
  html: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  device: {
    type: String,
    default: 'web',
    validator: (value) => ['web', 'mobile'].includes(value)
  }
})

const emit = defineEmits(['update:open', 'update:device', 'refresh', 'confirm-export'])

const mobilePreviewOverrideCss = `<style id="moxie-mobile-preview-override">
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
    padding: 14px 16px 24px !important;
    box-sizing: border-box !important;
    min-height: 100vh;
  }
  #wenyan {
    background: transparent !important;
    border-radius: 0 !important;
    padding: 14px 0 20px !important;
  }
</style>`

const previewHtml = computed(() => {
  if (!props.html) return ''
  if (props.device !== 'mobile') return props.html
  if (props.html.includes('id="moxie-mobile-preview-override"')) return props.html
  if (props.html.includes('</head>')) {
    return props.html.replace('</head>', `${mobilePreviewOverrideCss}</head>`)
  }
  return `${mobilePreviewOverrideCss}${props.html}`
})

const frameClass = computed(() => {
  if (props.device === 'mobile') {
    return 'mx-auto h-[680px] w-[320px] max-w-full rounded-[28px] border border-border bg-background shadow-[0_10px_28px_hsl(var(--foreground)/0.14)]'
  }
  return 'h-[680px] w-full rounded-lg border border-border bg-background shadow-sm'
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
    width-class="max-w-[1200px]"
    max-width="1200px"
    :title="`${platformLabel} 导出预览`"
    description="所见即所得预览，确认无误后再导出 HTML。"
    @update:open="setOpen"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2 rounded-md border border-border p-1">
        <UiButton
          size="sm"
          :variant="device === 'web' ? 'secondary' : 'ghost'"
          aria-label="切换为网页预览"
          @click="setDevice('web')"
        >
          <Monitor class="h-4 w-4" />
          Web
        </UiButton>
        <UiButton
          size="sm"
          :variant="device === 'mobile' ? 'secondary' : 'ghost'"
          aria-label="切换为手机预览"
          @click="setDevice('mobile')"
        >
          <Smartphone class="h-4 w-4" />
          手机
        </UiButton>
      </div>

      <UiButton
        size="sm"
        variant="outline"
        :disabled="loading"
        aria-label="刷新预览"
        @click="emit('refresh')"
      >
        <RefreshCw class="h-4 w-4" />
        刷新预览
      </UiButton>
    </div>

    <div class="rounded-xl border border-border bg-muted/20 p-4">
      <div
        v-if="loading"
        class="flex h-[680px] items-center justify-center text-sm text-muted-foreground"
      >
        正在生成预览...
      </div>

      <div
        v-else-if="error"
        class="flex h-[680px] items-center justify-center px-8 text-center text-sm text-destructive"
      >
        {{ error }}
      </div>

      <iframe
        v-else
        :class="frameClass"
        :srcdoc="previewHtml"
        title="导出预览"
        sandbox="allow-same-origin"
      />
    </div>

    <template #footer>
      <div class="ml-auto flex items-center gap-2">
        <UiButton variant="ghost" aria-label="关闭预览" @click="setOpen(false)">
          关闭
        </UiButton>
        <UiButton
          :disabled="loading || !!error || !html"
          aria-label="导出当前预览 HTML"
          @click="emit('confirm-export')"
        >
          导出 HTML
        </UiButton>
      </div>
    </template>
  </BaseDialog>
</template>
