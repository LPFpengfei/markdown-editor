<script setup>
import { Copy, FileCode2, FileDown, Image as ImageIcon } from 'lucide-vue-next'
import UiDropdownMenu from './ui/UiDropdownMenu.vue'
import UiDropdownMenuTrigger from './ui/UiDropdownMenuTrigger.vue'
import UiDropdownMenuContent from './ui/UiDropdownMenuContent.vue'
import UiDropdownMenuItem from './ui/UiDropdownMenuItem.vue'
import UiDropdownMenuLabel from './ui/UiDropdownMenuLabel.vue'
import UiDropdownMenuSeparator from './ui/UiDropdownMenuSeparator.vue'

const emit = defineEmits([
  'export-html',
  'export-toutiao',
  'export-wechat',
  'copy-wechat',
  'copy-toutiao',
  'open-share-card'
])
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

    <UiDropdownMenuContent align="end" class="w-60">
      <UiDropdownMenuLabel>一键复制富文本（直接粘贴发布）</UiDropdownMenuLabel>
      <UiDropdownMenuItem @select="emit('copy-wechat')">
        <Copy :size="14" class="text-muted-foreground" />
        <span>复制微信公众号富文本</span>
      </UiDropdownMenuItem>
      <UiDropdownMenuItem @select="emit('copy-toutiao')">
        <Copy :size="14" class="text-muted-foreground" />
        <span>复制今日头条富文本</span>
      </UiDropdownMenuItem>

      <UiDropdownMenuSeparator />
      <UiDropdownMenuLabel>导出 HTML 文件</UiDropdownMenuLabel>
      <UiDropdownMenuItem @select="emit('export-html')">
        <FileCode2 :size="14" class="text-muted-foreground" />
        <span>导出 HTML（原始）</span>
      </UiDropdownMenuItem>
      <UiDropdownMenuItem @select="emit('export-toutiao')">
        <FileDown :size="14" class="text-muted-foreground" />
        <span>导出今日头条 HTML</span>
      </UiDropdownMenuItem>
      <UiDropdownMenuItem @select="emit('export-wechat')">
        <FileDown :size="14" class="text-muted-foreground" />
        <span>导出微信公众号 HTML</span>
      </UiDropdownMenuItem>

      <UiDropdownMenuSeparator />
      <UiDropdownMenuLabel>视觉长图与卡片</UiDropdownMenuLabel>
      <UiDropdownMenuItem @select="emit('open-share-card')">
        <ImageIcon :size="14" class="text-muted-foreground" />
        <span>生成分享长图 / 小红书卡片</span>
      </UiDropdownMenuItem>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
</template>
