<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { AlertTriangle, Info, Loader2, X } from 'lucide-vue-next'
import { CircleAlert, CircleCheck } from './icons.js'
import { dismiss, toastState } from '../lib/toast.js'

const dark = ref(false)
let observer = null

const ICONS = {
  success: CircleCheck,
  info: Info,
  warning: AlertTriangle,
  error: CircleAlert,
  loading: Loader2
}

// 目标站的 toaster 跟随全局 .dark / data-theme，两个入口都要监听。
function syncTheme() {
  dark.value =
    document.documentElement.classList.contains('dark') ||
    document.documentElement.getAttribute('data-theme') === 'dark'
}

const items = computed(() =>
  toastState.items.map((item, index) => ({
    ...item,
    icon: ICONS[item.type] ?? null,
    offset: index
  }))
)

watch(
  () => toastState.items.length,
  (length) => {
    if (length > 0) syncTheme()
  }
)

onMounted(() => {
  syncTheme()
  observer = new MutationObserver(syncTheme)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme']
  })
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <Teleport to="body">
    <section
      class="toaster host"
      :data-sonner-theme="dark ? 'dark' : 'light'"
      :data-theme="dark ? 'dark' : 'light'"
      aria-label="Notifications Alt+T"
      aria-live="polite"
      aria-relevant="additions text"
      aria-atomic="false"
      tabindex="-1"
    >
      <ol class="toaster-list" dir="ltr" tabindex="-1">
        <li
          v-for="item in items"
          :key="item.id"
          class="toast-item"
          :data-type="item.type"
          :data-styled="true"
          :data-mounted="true"
          :data-front="item.offset === 0"
          :data-index="item.offset"
          :data-visible="true"
          :style="{ '--index': item.offset, '--toasts-before': item.offset, '--z-index': items.length - item.offset }"
          tabindex="0"
        >
          <div v-if="item.icon" class="toast-icon" data-icon="">
            <component :is="item.icon" :size="16" :class="{ 'animate-spin': item.type === 'loading' }" />
          </div>
          <div class="toast-content" data-content="">
            <div class="toast-title" data-title="">{{ item.message }}</div>
            <div v-if="item.description" class="toast-description" data-description="">
              {{ item.description }}
            </div>
          </div>
          <button
            type="button"
            class="toast-close"
            data-close-button=""
            aria-label="Close toast"
            @click="dismiss(item.id)"
          >
            <X :size="12" />
          </button>
        </li>
      </ol>
    </section>
  </Teleport>
</template>

<style scoped>
.toaster {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 999999999;
  width: 356px;
  max-width: calc(100vw - 32px);
  pointer-events: none;
}

.toaster-list {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  outline: 0;
}

.toast-item {
  --normal-bg: hsl(var(--popover));
  --normal-text: hsl(var(--popover-foreground));
  --normal-border: hsl(var(--border));
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 16px;
  border: 1px solid var(--normal-border);
  border-radius: var(--radius);
  background: var(--normal-bg);
  color: var(--normal-text);
  box-shadow: 0 4px 12px hsl(var(--foreground) / 0.1);
  font-size: 13px;
  overflow-wrap: anywhere;
  pointer-events: auto;
  animation: toast-in 200ms ease-out;
}

.toast-item:focus-visible {
  box-shadow:
    0 4px 12px hsl(var(--foreground) / 0.1),
    0 0 0 2px hsl(var(--foreground) / 0.2);
  outline: none;
}

.toast-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: flex-start;
  width: 16px;
  height: 16px;
  margin-left: -3px;
  margin-right: 4px;
}

.toast-icon :deep(svg) {
  flex-shrink: 0;
  margin-left: -1px;
}

.toast-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.toast-title {
  font-weight: 500;
  line-height: 1.5;
  color: inherit;
}

.toast-description {
  font-weight: 400;
  line-height: 1.4;
  color: hsl(var(--muted-foreground));
}

.toast-close {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid var(--normal-border);
  border-radius: 9999px;
  background: var(--normal-bg);
  color: var(--normal-text);
  transform: translate(-35%, -35%);
  opacity: 0;
  cursor: pointer;
  transition:
    opacity 100ms,
    background 200ms,
    border-color 200ms;
}

.toast-item:hover .toast-close,
.toast-close:focus-visible {
  opacity: 1;
}

.toast-item[data-type='success'] .toast-icon {
  color: hsl(140 100% 27%);
}

.toast-item[data-type='info'] .toast-icon {
  color: hsl(210 92% 45%);
}

.toast-item[data-type='warning'] .toast-icon {
  color: hsl(31 92% 45%);
}

.toast-item[data-type='error'] .toast-icon {
  color: hsl(var(--destructive));
}

[data-sonner-theme='dark'] .toast-item[data-type='success'] .toast-icon {
  color: hsl(150 86% 65%);
}

[data-sonner-theme='dark'] .toast-item[data-type='info'] .toast-icon {
  color: hsl(216 87% 65%);
}

[data-sonner-theme='dark'] .toast-item[data-type='warning'] .toast-icon {
  color: hsl(46 87% 65%);
}

[data-sonner-theme='dark'] .toast-item[data-type='error'] .toast-icon {
  color: hsl(358 100% 81%);
}

@keyframes toast-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .toast-item {
    animation: none;
  }
}
</style>
