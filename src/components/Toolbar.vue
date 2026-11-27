<template>
  <header class="toolbar">
    <!-- 左侧：侧栏切换 + 标题 -->
    <div class="toolbar-left">
      <button class="btn btn-icon" title="收起侧栏" @click="$emit('toggle-sidebar')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <line x1="9" y1="3" x2="9" y2="21"/>
        </svg>
      </button>
      <h1 class="doc-title">{{ title }}</h1>
    </div>

    <!-- 中间：主要操作 -->
    <div class="toolbar-center">
      <!-- 新建文档 -->
      <button class="btn btn-icon" title="新建文档" @click="$emit('new-doc')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="12" y1="12" x2="12" y2="18"/>
          <line x1="9" y1="15" x2="15" y2="15"/>
        </svg>
      </button>

      <!-- 打开文件 -->
      <button class="btn btn-icon" title="打开 .md 文件（也可直接拖入）" @click="$emit('open-file')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </button>

      <!-- 保存 -->
      <button class="btn btn-icon" title="保存为 Markdown（Ctrl/⌘+S）" @click="$emit('save')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
          <polyline points="17 21 17 13 7 13 7 21"/>
          <polyline points="7 3 7 8 15 8"/>
        </svg>
      </button>

      <!-- 导出 HTML -->
      <button class="btn btn-icon" title="导出 HTML" @click="$emit('export-html')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="16 18 22 12 16 6"/>
          <polyline points="8 6 2 12 8 18"/>
        </svg>
      </button>

      <!-- 导出 PDF -->
      <button class="btn btn-icon" title="导出 PDF（通过浏览器打印）" @click="$emit('export-pdf')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 6 2 18 2 18 9"/>
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
          <rect x="6" y="14" width="12" height="8"/>
        </svg>
      </button>
    </div>

    <!-- 分隔线 -->
    <div class="toolbar-divider"></div>

    <!-- 右侧：更多功能 -->
    <div class="toolbar-right">
      <!-- 插件与命令 -->
      <button class="btn btn-icon" title="插件与命令" @click="$emit('open-plugins')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7"/>
          <rect x="14" y="3" width="7" height="7"/>
          <rect x="14" y="14" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/>
        </svg>
      </button>

      <!-- 源码模式 -->
      <button 
        :class="['btn btn-icon', { active: isSourceMode }]"
        title="切换到源码模式（Ctrl/⌘+/）"
        @click="$emit('toggle-source')"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="16 18 22 12 16 6"/>
          <polyline points="8 6 2 12 8 18"/>
        </svg>
      </button>

      <!-- 主题编辑器 -->
      <button class="btn btn-icon" title="主题编辑器" @click="$emit('open-theme-editor')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="13.5" cy="6.5" r="1"/>
          <circle cx="17.5" cy="10.5" r="1"/>
          <circle cx="8.5" cy="7.5" r="1"/>
          <circle cx="6.5" cy="12.5" r="1"/>
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
        </svg>
      </button>

      <!-- WebDAV 同步 -->
      <button class="btn btn-icon" title="WebDAV 同步" @click="$emit('open-webdav')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
          <path d="M12 12v9"/>
          <path d="m8 17 4 4 4-4"/>
        </svg>
      </button>

      <!-- 图床设置 -->
      <button class="btn btn-icon" title="图床设置" @click="$emit('open-image-host')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
      </button>

      <!-- 深色模式 -->
      <button 
        :class="['btn btn-icon', { active: isDark }]"
        :title="isDark ? '切换到浅色' : '切换到深色'"
        @click="$emit('toggle-theme')"
      >
        <svg v-if="!isDark" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '无标题'
  },
  isDark: {
    type: Boolean,
    default: false
  },
  isSourceMode: {
    type: Boolean,
    default: false
  },
  canUndo: {
    type: Boolean,
    default: false
  },
  canRedo: {
    type: Boolean,
    default: false
  }
})

defineEmits([
  'toggle-sidebar',
  'new-doc',
  'open-file',
  'save',
  'export-html',
  'export-pdf',
  'toggle-source',
  'toggle-theme',
  'undo',
  'redo',
  'open-plugins',
  'open-theme-editor',
  'open-webdav',
  'open-image-host'
])
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  height: var(--toolbar-height);
  padding: 0 12px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-primary);
  gap: 4px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.doc-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.toolbar-center {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 16px;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: var(--border-primary);
  margin: 0 8px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}

.btn-icon {
  width: 32px;
  height: 32px;
  padding: 0;
  color: var(--text-secondary);
}

.btn-icon:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.btn-icon.active {
  background: var(--bg-active);
  color: var(--text-primary);
}
</style>
