<script setup>
import { FileDown } from 'lucide-vue-next'
import UiDropdownMenu from './ui/UiDropdownMenu.vue'
import UiDropdownMenuTrigger from './ui/UiDropdownMenuTrigger.vue'
import UiDropdownMenuContent from './ui/UiDropdownMenuContent.vue'
import UiDropdownMenuItem from './ui/UiDropdownMenuItem.vue'

const emit = defineEmits(['export-html', 'export-toutiao', 'export-wechat'])
</script>

<template>
  <UiDropdownMenu>
    <UiDropdownMenuTrigger as-child>
      <button
        type="button"
        title="导出 HTML"
        aria-label="导出 HTML"
        class="hidden h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground active:scale-95 md:flex"
      >
        <FileDown :size="17" />
      </button>
    </UiDropdownMenuTrigger>

    <UiDropdownMenuContent align="end" class="w-52">
      <UiDropdownMenuItem @select="emit('export-html')">
        导出 HTML（原始）
      </UiDropdownMenuItem>
      <UiDropdownMenuItem @select="emit('export-toutiao')">
        导出今日头条 HTML
      </UiDropdownMenuItem>
      <UiDropdownMenuItem @select="emit('export-wechat')">
        导出微信公众号 HTML
      </UiDropdownMenuItem>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
</template>
