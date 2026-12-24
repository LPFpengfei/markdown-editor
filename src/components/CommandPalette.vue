<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import {
  Cloud,
  Copy,
  FilePlus2,
  FileText,
  GitBranch,
  Hash,
  History,
  Image as ImageIcon,
  Maximize2,
  Monitor,
  Moon,
  Palette,
  Search,
  Smartphone,
  Sparkles,
  Sun,
  Wand2
} from 'lucide-vue-next'
import {
  TOUTIAO_EXPORT_STYLE_OPTIONS,
  WECHAT_EXPORT_STYLE_OPTIONS
} from '../lib/markdown.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  docs: { type: Array, default: () => [] },
  currentId: { type: String, default: '' },
  outline: { type: Array, default: () => [] },
  styleType: { type: String, default: 'normal' },
  viewport: { type: String, default: 'desktop' },
  dark: { type: Boolean, default: false },
  zenMode: { type: Boolean, default: false }
})

const emit = defineEmits([
  'update:open',
  'select-doc',
  'jump-heading',
  'set-style',
  'apply-wechat-preset',
  'apply-toutiao-preset',
  'set-viewport',
  'copy-platform',
  'open-templates',
  'open-polish',
  'open-inspector',
  'open-share-card',
  'open-history',
  'open-theme',
  'open-find',
  'open-cloud-sync',
  'sync-github',
  'toggle-dark',
  'toggle-zen',
  'toggle-source'
])

const inputRef = ref(null)
const query = ref('')
const activeIndex = ref(0)

const allItems = computed(() => {
  const items = [
    // 高频创作与发布动作
    {
      id: 'act-copy-wechat',
      group: '发布与创作',
      label: '一键复制微信公众号富文本',
      hint: '直接粘贴到公众号后台',
      keywords: 'wechat copy 微信 复制 公众号 富文本',
      icon: Copy,
      run: () => emit('copy-platform', 'wechat')
    },
    {
      id: 'act-copy-toutiao',
      group: '发布与创作',
      label: '一键复制今日头条富文本',
      hint: '直接粘贴到头条后台',
      keywords: 'toutiao copy 头条 复制 富文本',
      icon: Copy,
      run: () => emit('copy-platform', 'toutiao')
    },
    {
      id: 'act-share-card',
      group: '发布与创作',
      label: '生成分享长图 / 小红书卡片 / 金句海报',
      hint: '2x 高清 PNG',
      keywords: 'card image png 卡片 长图 小红书 海报 分享',
      icon: ImageIcon,
      run: () => emit('open-share-card')
    },
    {
      id: 'act-inspector',
      group: '发布与创作',
      label: '打开发布前体检仪',
      hint: '可读性评分与信息流模拟',
      keywords: 'inspect health score 体检 检查 可读性 信息流',
      icon: Sparkles,
      run: () => emit('open-inspector')
    },
    {
      id: 'act-polish',
      group: '发布与创作',
      label: '一键中文排版润色',
      hint: '盘古空格 / 标点规范 / 差异预览',
      keywords: 'polish pangu format 润色 排版 空格 标点',
      icon: Wand2,
      run: () => emit('open-polish')
    },
    {
      id: 'act-templates',
      group: '发布与创作',
      label: '从写作模板库新建文档',
      hint: '8 套精选中文模板',
      keywords: 'template new 模板 新建 公众号 头条 周报 读书笔记',
      icon: FilePlus2,
      run: () => emit('open-templates')
    },
    {
      id: 'act-history',
      group: '发布与创作',
      label: '打开文档时光机（版本快照与 Diff）',
      hint: '本地无损回溯',
      keywords: 'history snapshot diff 时光机 历史 版本 快照 恢复',
      icon: History,
      run: () => emit('open-history')
    },
    {
      id: 'act-find',
      group: '发布与创作',
      label: '查找与替换',
      hint: 'Ctrl/⌘+Shift+F',
      keywords: 'find replace search 查找 替换 搜索',
      icon: Search,
      run: () => emit('open-find')
    },

    // 云同步与多端
    {
      id: 'sync-open',
      group: '云同步与多端',
      label: '配置云同步（GitHub 私有仓库 / WebDAV）',
      hint: '纯前端直连，不留存数据',
      keywords: 'sync cloud github webdav 同步 云同步 私有仓库 多端 备份',
      icon: Cloud,
      run: () => emit('open-cloud-sync')
    },
    {
      id: 'sync-github-now',
      group: '云同步与多端',
      label: '立即同步到 GitHub 私有仓库',
      hint: '双向合并文档与文件夹',
      keywords: 'sync github push pull 同步 私有仓库 提交 拉取',
      icon: GitBranch,
      run: () => emit('sync-github')
    },

    // 风格与视图切换
    {
      id: 'style-normal',
      group: '风格与画布',
      label: '切换到「普通纸墨」风格',
      hint: props.styleType === 'normal' ? '当前' : '纯净书写',
      keywords: 'normal ink paper 纸墨 普通 默认',
      icon: Palette,
      run: () => emit('set-style', 'normal')
    },
    {
      id: 'style-wechat',
      group: '风格与画布',
      label: '切换到「微信公众号」实时排版风格',
      hint: props.styleType === 'wechat' ? '当前' : '微信样式',
      keywords: 'wechat 微信 公众号 样式 风格',
      icon: Palette,
      run: () => emit('set-style', 'wechat')
    },
    {
      id: 'style-toutiao',
      group: '风格与画布',
      label: '切换到「今日头条」实时排版风格',
      hint: props.styleType === 'toutiao' ? '当前' : '头条样式',
      keywords: 'toutiao 今日头条 头条 样式 风格',
      icon: Palette,
      run: () => emit('set-style', 'toutiao')
    },
    {
      id: 'view-mobile',
      group: '风格与画布',
      label: props.viewport === 'mobile' ? '切换为桌面宽屏画布' : '切换为手机模拟画布（390px）',
      hint: '平台模式实时生效',
      keywords: 'mobile phone desktop 手机 桌面 视图 画布',
      icon: props.viewport === 'mobile' ? Monitor : Smartphone,
      run: () => emit('set-viewport', props.viewport === 'mobile' ? 'desktop' : 'mobile')
    },
    {
      id: 'view-theme-studio',
      group: '风格与画布',
      label: '打开无遮罩主题排版工坊',
      hint: '右侧实时定制',
      keywords: 'theme studio 主题 编辑器 定制 配色',
      icon: Palette,
      run: () => emit('open-theme')
    },
    {
      id: 'view-dark',
      group: '风格与画布',
      label: props.dark ? '切换到浅色模式' : '切换到深色模式',
      hint: '明暗外观',
      keywords: 'dark light mode 深色 浅色 夜间',
      icon: props.dark ? Sun : Moon,
      run: () => emit('toggle-dark')
    },
    {
      id: 'view-zen',
      group: '风格与画布',
      label: props.zenMode ? '退出禅定无干扰模式' : '进入禅定无干扰写作模式',
      hint: '隐藏工具栏与状态栏',
      keywords: 'zen focus fullscreen 禅定 沉浸 专注 全屏',
      icon: Maximize2,
      run: () => emit('toggle-zen')
    }
  ]

  // 微信 8 套预设速切
  for (const preset of WECHAT_EXPORT_STYLE_OPTIONS) {
    items.push({
      id: `wx-preset-${preset.id}`,
      group: '微信风格预设',
      label: `微信 · ${preset.label}`,
      hint: preset.tagline,
      keywords: `wechat 微信 ${preset.label} ${preset.tagline}`,
      swatch: preset.swatches[2],
      run: () => emit('apply-wechat-preset', preset.id)
    })
  }

  // 头条 8 套预设速切
  for (const preset of TOUTIAO_EXPORT_STYLE_OPTIONS) {
    items.push({
      id: `tt-preset-${preset.id}`,
      group: '头条风格预设',
      label: `头条 · ${preset.label}`,
      hint: preset.tagline,
      keywords: `toutiao 头条 ${preset.label} ${preset.tagline}`,
      swatch: preset.swatches[2],
      run: () => emit('apply-toutiao-preset', preset.id)
    })
  }

  // 文档快速切换
  for (const doc of props.docs) {
    items.push({
      id: `doc-${doc.id}`,
      group: '切换文档',
      label: doc.title || '未命名文档',
      hint: doc.id === props.currentId ? '当前文档' : '打开文档',
      keywords: `doc 文档 ${doc.title || ''}`,
      icon: FileText,
      run: () => emit('select-doc', doc.id)
    })
  }

  // 大纲章节跳转
  for (const heading of props.outline) {
    items.push({
      id: `heading-${heading.line}-${heading.text}`,
      group: '本文大纲跳转',
      label: `${'#'.repeat(heading.level)} ${heading.text}`,
      hint: `第 ${heading.line + 1} 行`,
      keywords: `# outline 标题 大纲 ${heading.text}`,
      icon: Hash,
      run: () => emit('jump-heading', heading)
    })
  }

  return items
})

const filteredItems = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) {
    // 默认展示高频动作 + 风格切换 + 文档列表前 5 项，清爽不杂乱
    return allItems.value.filter(
      (item) =>
        item.group === '发布与创作' ||
        item.group === '云同步与多端' ||
        item.group === '风格与画布' ||
        item.group === '切换文档'
    ).slice(0, 20)
  }

  if (q.startsWith('#')) {
    const sub = q.slice(1).trim()
    return allItems.value.filter(
      (item) => item.group === '本文大纲跳转' && (!sub || item.label.toLowerCase().includes(sub))
    )
  }

  return allItems.value
    .filter((item) => `${item.label} ${item.hint} ${item.keywords}`.toLowerCase().includes(q))
    .slice(0, 24)
})

watch(
  () => props.open,
  async (open) => {
    if (!open) return
    query.value = ''
    activeIndex.value = 0
    await nextTick()
    inputRef.value?.focus()
  }
)

watch(filteredItems, () => {
  activeIndex.value = 0
})

function close() {
  emit('update:open', false)
}

function execute(item) {
  if (!item) return
  close()
  item.run()
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!filteredItems.value.length) return
    activeIndex.value = (activeIndex.value + 1) % filteredItems.value.length
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (!filteredItems.value.length) return
    activeIndex.value =
      (activeIndex.value - 1 + filteredItems.value.length) % filteredItems.value.length
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    execute(filteredItems.value[activeIndex.value])
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
      role="presentation"
      @mousedown.self="close"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="全局命令面板"
        class="w-full max-w-[600px] overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl"
        @keydown="onKeydown"
      >
        <div class="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search :size="16" class="shrink-0 text-muted-foreground" />
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            placeholder="搜索命令、风格预设、文档，或输入 # 跳转大纲…"
            aria-label="搜索命令与文档"
            class="w-full bg-transparent text-sm text-foreground outline-none focus-visible:outline-none placeholder:text-muted-foreground/70"
          />
          <kbd class="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div class="max-h-[56vh] overflow-y-auto p-2">
          <div
            v-if="filteredItems.length === 0"
            class="py-10 text-center text-sm text-muted-foreground"
          >
            没有找到匹配的命令或文档
          </div>

          <template v-else>
            <button
              v-for="(item, index) in filteredItems"
              :key="item.id"
              type="button"
              :class="[
                'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                index === activeIndex
                  ? 'bg-muted text-foreground'
                  : 'text-foreground/85 hover:bg-muted/60'
              ]"
              @mouseenter="activeIndex = index"
              @click="execute(item)"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  v-if="item.swatch"
                  class="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                  :style="{ backgroundColor: item.swatch }"
                />
                <component :is="item.icon" v-else :size="15" class="shrink-0 text-muted-foreground" />
                <div class="min-w-0">
                  <div class="truncate text-sm font-medium">{{ item.label }}</div>
                  <div class="truncate text-[11px] text-muted-foreground">{{ item.group }}</div>
                </div>
              </div>
              <span class="shrink-0 text-xs text-muted-foreground">{{ item.hint }}</span>
            </button>
          </template>
        </div>

        <div class="flex items-center justify-between border-t border-border bg-muted/35 px-4 py-2 text-[11px] text-muted-foreground">
          <span>↑↓ 选择 · Enter 执行 · 输入 # 搜标题</span>
          <span>素笺命令面板</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>
