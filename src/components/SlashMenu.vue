<template>
  <Teleport to="body">
    <div 
      class="slash-menu"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
    >
      <div class="slash-header">基本</div>
      <div class="slash-items">
        <button class="slash-item" @click="$emit('select', 'heading1')">
          <span class="icon">H1</span>
          <span class="label">一级标题</span>
          <span class="shortcut"># </span>
        </button>
        <button class="slash-item" @click="$emit('select', 'heading2')">
          <span class="icon">H2</span>
          <span class="label">二级标题</span>
          <span class="shortcut">## </span>
        </button>
        <button class="slash-item" @click="$emit('select', 'heading3')">
          <span class="icon">H3</span>
          <span class="label">三级标题</span>
          <span class="shortcut">### </span>
        </button>
        
        <div class="slash-divider"></div>
        
        <button class="slash-item" @click="$emit('select', 'bold')">
          <span class="icon">B</span>
          <span class="label">加粗</span>
          <span class="shortcut">** **</span>
        </button>
        <button class="slash-item" @click="$emit('select', 'italic')">
          <span class="icon"><em>I</em></span>
          <span class="label">斜体</span>
          <span class="shortcut">* *</span>
        </button>
        <button class="slash-item" @click="$emit('select', 'code')">
          <span class="icon">&lt;/&gt;</span>
          <span class="label">行内代码</span>
          <span class="shortcut">` `</span>
        </button>
        
        <div class="slash-divider"></div>
        
        <button class="slash-item" @click="$emit('select', 'codeblock')">
          <span class="icon">{ }</span>
          <span class="label">代码块</span>
          <span class="shortcut">```</span>
        </button>
        <button class="slash-item" @click="$emit('select', 'quote')">
          <span class="icon">❝</span>
          <span class="label">引用</span>
          <span class="shortcut">&gt; </span>
        </button>
        <button class="slash-item" @click="$emit('select', 'divider')">
          <span class="icon">―</span>
          <span class="label">分割线</span>
          <span class="shortcut">---</span>
        </button>
        
        <div class="slash-divider"></div>
        
        <button class="slash-item" @click="$emit('select', 'list')">
          <span class="icon">•</span>
          <span class="label">无序列表</span>
          <span class="shortcut">- </span>
        </button>
        <button class="slash-item" @click="$emit('select', 'orderedlist')">
          <span class="icon">1.</span>
          <span class="label">有序列表</span>
          <span class="shortcut">1. </span>
        </button>
        <button class="slash-item" @click="$emit('select', 'tasklist')">
          <span class="icon">☑</span>
          <span class="label">任务列表</span>
          <span class="shortcut">- [ ] </span>
        </button>
        
        <div class="slash-divider"></div>
        
        <button class="slash-item" @click="$emit('select', 'link')">
          <span class="icon">🔗</span>
          <span class="label">链接</span>
          <span class="shortcut">[ ]()</span>
        </button>
        <button class="slash-item" @click="$emit('select', 'image')">
          <span class="icon">🖼️</span>
          <span class="label">图片</span>
          <span class="shortcut">![ ]()</span>
        </button>
        <button class="slash-item" @click="$emit('select', 'table')">
          <span class="icon">⊞</span>
          <span class="label">表格</span>
          <span class="shortcut">| | |</span>
        </button>
        <button class="slash-item" @click="$emit('select', 'math')">
          <span class="icon">∑</span>
          <span class="label">数学公式</span>
          <span class="shortcut">$$ $$</span>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  position: {
    type: Object,
    default: () => ({ x: 0, y: 0 })
  }
})

defineEmits(['select', 'close'])
</script>

<style scoped>
.slash-menu {
  position: fixed;
  background: var(--bg-primary);
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  min-width: 240px;
  max-height: 400px;
  overflow-y: auto;
  z-index: 500;
}

.slash-header {
  padding: 10px 16px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.slash-items {
  padding: 4px;
}

.slash-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: none;
  color: var(--text-primary);
  font-size: 13px;
  cursor: pointer;
  border-radius: 6px;
}

.slash-item:hover {
  background: var(--bg-hover);
}

.slash-item .icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  font-family: var(--font-mono);
}

.slash-item .label {
  flex: 1;
  text-align: left;
}

.slash-item .shortcut {
  color: var(--text-tertiary);
  font-size: 11px;
  font-family: var(--font-mono);
}

.slash-divider {
  height: 1px;
  background: var(--border-primary);
  margin: 4px 8px;
}
</style>
