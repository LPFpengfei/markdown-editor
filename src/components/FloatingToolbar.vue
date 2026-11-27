<template>
  <Teleport to="body">
    <div 
      class="floating-toolbar"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
    >
      <button class="tool-btn" title="加粗" @click="$emit('apply', 'bold')">
        <strong>B</strong>
      </button>
      <button class="tool-btn" title="斜体" @click="$emit('apply', 'italic')">
        <em>I</em>
      </button>
      <button class="tool-btn" title="删除线" @click="$emit('apply', 'strikethrough')">
        <s>S</s>
      </button>
      <button class="tool-btn" title="行内代码" @click="$emit('apply', 'code')">
        <code>&lt;/&gt;</code>
      </button>
      <button class="tool-btn" title="链接" @click="$emit('apply', 'link')">
        🔗
      </button>
      <button class="tool-btn" title="清除格式" @click="$emit('apply', 'clear')">
        ✕
      </button>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  position: {
    type: Object,
    default: () => ({ x: 0, y: 0 })
  },
  selection: {
    type: String,
    default: ''
  }
})

defineEmits(['apply'])
</script>

<style scoped>
.floating-toolbar {
  position: fixed;
  transform: translate(-50%, -100%);
  display: flex;
  gap: 2px;
  padding: 4px;
  background: var(--bg-primary);
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  z-index: 500;
}

.floating-toolbar::after {
  content: '';
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 12px;
  background: var(--bg-primary);
  border-right: 1px solid var(--border-primary);
  border-bottom: 1px solid var(--border-primary);
  transform: translateX(-50%) rotate(45deg);
}

.tool-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border: none;
  background: none;
  color: var(--text-primary);
  font-size: 13px;
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tool-btn:hover {
  background: var(--bg-hover);
}

.tool-btn code {
  font-size: 11px;
  font-family: var(--font-mono);
}
</style>
