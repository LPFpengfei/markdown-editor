<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

/**
 * 目标站设置弹窗的公共外壳。
 * 负责 Teleport、遮罩、Esc 关闭、打开时聚焦第一个可交互元素以及关闭后
 * 把焦点还给触发按钮。对话框内容本身由调用方通过默认插槽与 footer 插槽提供。
 */

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  widthClass: { type: String, default: 'max-w-md' },
  maxWidth: { type: String, default: '' }
})

const emit = defineEmits(['update:open'])

const panelRef = ref(null)
let previouslyFocused = null

const panelStyle = computed(() => {
  if (!props.maxWidth) return undefined
  return {
    maxWidth: props.maxWidth
  }
})

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function close() {
  emit('update:open', false)
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key !== 'Tab') return

  const focusables = [...(panelRef.value?.querySelectorAll(FOCUSABLE) ?? [])].filter(
    (element) => element.offsetParent !== null
  )
  if (focusables.length === 0) {
    event.preventDefault()
    return
  }
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function focusFirst() {
  nextTick(() => {
    const focusables = [...(panelRef.value?.querySelectorAll(FOCUSABLE) ?? [])].filter(
      (element) => element.offsetParent !== null
    )
    ;(focusables[0] ?? panelRef.value)?.focus()
  })
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      previouslyFocused = document.activeElement
      window.addEventListener('keydown', onKeydown)
      focusFirst()
    } else {
      window.removeEventListener('keydown', onKeydown)
      previouslyFocused?.focus?.()
      previouslyFocused = null
    }
  }
)

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="mx-dialog">
      <div v-if="open" class="dialog-layer" role="presentation">
        <div class="dialog-overlay" aria-hidden="true" @click="close" />
        <section
          ref="panelRef"
          class="dialog-panel"
          :class="widthClass"
          :style="panelStyle"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mx-dialog-title"
          aria-describedby="mx-dialog-description"
          tabindex="-1"
        >
          <header class="dialog-header">
            <h2 id="mx-dialog-title" class="dialog-title">{{ title }}</h2>
            <p v-if="description" id="mx-dialog-description" class="dialog-description">
              {{ description }}
            </p>
            <button type="button" class="dialog-close" aria-label="Close" @click="close">
              <X :size="16" />
              <span class="sr-only">Close</span>
            </button>
          </header>

          <div class="dialog-body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="dialog-footer">
            <slot name="footer" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog-layer {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.dialog-overlay {
  position: absolute;
  inset: 0;
  background: hsl(var(--foreground) / 0.5);
}

.dialog-panel {
  position: relative;
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: calc(100% - 2rem);
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  padding: 24px;
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  box-shadow:
    0 10px 15px -3px hsl(var(--foreground) / 0.1),
    0 4px 6px -4px hsl(var(--foreground) / 0.1);
  outline: none;
}

.dialog-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dialog-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.025em;
}

.dialog-description {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: hsl(var(--muted-foreground));
}

.dialog-close {
  position: absolute;
  top: 16px;
  right: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: inherit;
  opacity: 0.7;
  cursor: pointer;
  transition: opacity 150ms;
}

.dialog-close:hover {
  opacity: 1;
}

.dialog-close:focus-visible {
  outline: 2px solid hsl(var(--ring));
  outline-offset: 2px;
}

.dialog-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dialog-footer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mx-dialog-enter-active,
.mx-dialog-leave-active {
  transition: opacity 200ms;
}

.mx-dialog-enter-active .dialog-panel,
.mx-dialog-leave-active .dialog-panel {
  transition:
    opacity 200ms,
    transform 200ms;
}

.mx-dialog-enter-from,
.mx-dialog-leave-to {
  opacity: 0;
}

.mx-dialog-enter-from .dialog-panel,
.mx-dialog-leave-to .dialog-panel {
  opacity: 0;
  transform: translateY(4px) scale(0.97);
}

@media (min-width: 640px) {
  .dialog-panel {
    max-width: 28rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mx-dialog-enter-active,
  .mx-dialog-leave-active,
  .mx-dialog-enter-active .dialog-panel,
  .mx-dialog-leave-active .dialog-panel {
    transition: none;
  }
}
</style>
