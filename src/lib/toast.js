import { reactive } from 'vue'

/**
 * 轻量 toast 状态库，行为对齐目标站使用的 sonner：
 * - 默认 4s 自动关闭；loading 不自动关闭；
 * - 相同 id 再次调用会原地替换（loading -> success/error）；
 * - 支持 description 第二行说明。
 */

const DEFAULT_DURATION = 4000
const MAX_TOASTS = 3

let nextId = 1
const timers = new Map()

export const toastState = reactive({
  items: []
})

function clearTimer(id) {
  const timer = timers.get(id)
  if (timer) {
    clearTimeout(timer)
    timers.delete(id)
  }
}

function remove(id) {
  clearTimer(id)
  const index = toastState.items.findIndex((item) => item.id === id)
  if (index >= 0) toastState.items.splice(index, 1)
}

function schedule(item) {
  if (item.duration === Infinity || item.type === 'loading') return
  const timer = setTimeout(() => remove(item.id), item.duration)
  timers.set(item.id, timer)
}

export function dismiss(id) {
  if (id === undefined) {
    toastState.items.forEach((item) => clearTimer(item.id))
    toastState.items.splice(0)
    return
  }
  remove(id)
}

function publish(message, options = {}, type = 'default') {
  const id = options.id ?? nextId++
  const duration =
    options.duration ?? (type === 'loading' ? Infinity : DEFAULT_DURATION)
  const item = {
    id,
    type,
    message,
    description: options.description ?? '',
    duration,
    createdAt: Date.now()
  }

  clearTimer(id)
  const existing = toastState.items.find((entry) => entry.id === id)
  if (existing) {
    Object.assign(existing, item)
  } else {
    toastState.items.push(item)
  }

  // 与 sonner 一致：只保留最近 3 条可见，否则新提示会把旧提示挤出屏幕。
  while (toastState.items.length > MAX_TOASTS) {
    remove(toastState.items[0].id)
  }

  schedule(item)
  return id
}

function toast(message, options) {
  return publish(message, options, 'default')
}

toast.success = (message, options) => publish(message, options, 'success')
toast.error = (message, options) => publish(message, options, 'error')
toast.warning = (message, options) => publish(message, options, 'warning')
toast.info = (message, options) => publish(message, options, 'info')
toast.loading = (message, options) => publish(message, options, 'loading')
toast.dismiss = dismiss
toast.remove = remove

export { toast }
