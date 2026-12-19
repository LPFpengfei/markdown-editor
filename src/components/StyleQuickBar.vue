<script setup>
import { Check, Copy, Monitor, Smartphone } from 'lucide-vue-next'

defineProps({
  styleType: {
    type: String,
    default: 'normal'
  },
  viewport: {
    type: String,
    default: 'desktop'
  },
  accentColor: {
    type: String,
    default: ''
  },
  copied: {
    type: Boolean,
    default: false
  },
  copying: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:styleType', 'update:viewport', 'copy-platform'])

const items = [
  { value: 'normal', label: '纸墨' },
  { value: 'wechat', label: '微信' },
  { value: 'toutiao', label: '头条' }
]
</script>

<template>
  <div class="hidden items-center gap-1.5 lg:flex" role="group" aria-label="快捷切换排版风格">
    <div class="flex items-center rounded-lg border border-border bg-muted/50 p-0.5">
      <button
        v-for="item in items"
        :key="item.value"
        type="button"
        :aria-pressed="styleType === item.value"
        :title="`切换到${item.label}风格`"
        :class="[
          'flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring',
          styleType === item.value
            ? 'bg-background text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground'
        ]"
        @click="emit('update:styleType', item.value)"
      >
        <span
          v-if="styleType === item.value && accentColor && item.value !== 'normal'"
          class="h-1.5 w-1.5 rounded-full"
          :style="{ backgroundColor: accentColor }"
        />
        {{ item.label }}
      </button>
    </div>

    <template v-if="styleType !== 'normal'">
      <div class="flex items-center rounded-lg border border-border bg-muted/50 p-0.5">
        <button
          type="button"
          title="桌面编辑画布"
          aria-label="桌面编辑画布"
          :aria-pressed="viewport === 'desktop'"
          :class="[
            'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
            viewport === 'desktop'
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          ]"
          @click="emit('update:viewport', 'desktop')"
        >
          <Monitor :size="14" />
        </button>
        <button
          type="button"
          title="手机模拟画布（390px）"
          aria-label="手机模拟画布（390px）"
          :aria-pressed="viewport === 'mobile'"
          :class="[
            'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
            viewport === 'mobile'
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          ]"
          @click="emit('update:viewport', 'mobile')"
        >
          <Smartphone :size="14" />
        </button>
      </div>

      <button
        type="button"
        :disabled="copying"
        :title="styleType === 'wechat' ? '一键复制微信公众号富文本（直接粘贴至公众号后台）' : '一键复制今日头条富文本（直接粘贴至头条后台）'"
        :aria-label="styleType === 'wechat' ? '复制微信富文本' : '复制头条富文本'"
        class="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-all duration-150 hover:bg-muted active:scale-95 disabled:opacity-50"
        @click="emit('copy-platform', styleType)"
      >
        <Check v-if="copied" :size="13" :style="{ color: accentColor || undefined }" />
        <Copy v-else :size="13" :style="{ color: accentColor || undefined }" />
        <span>{{ copied ? '已复制' : styleType === 'wechat' ? '复制微信' : '复制头条' }}</span>
      </button>
    </template>
  </div>
</template>
