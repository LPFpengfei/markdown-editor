// 目标站 mdeditor.cn 的插件注册器复刻。
// 行为与持久化键按线上 bundle 复刻，不做额外抽象。

const PLUGINS_STORAGE_KEY = 'sujian:plugins'

function readEnabledState() {
  try {
    return JSON.parse(localStorage.getItem(PLUGINS_STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

function matchShortcut(event, shortcut) {
  const parts = shortcut.split('+').map((part) => part.trim().toLowerCase())
  const key = parts[parts.length - 1]
  const wantsModifier = parts.includes('ctrl') || parts.includes('cmd') || parts.includes('meta')
  const wantsShift = parts.includes('shift')
  const wantsAlt = parts.includes('alt')

  if (wantsModifier !== (event.ctrlKey || event.metaKey)) return false
  if (wantsShift !== event.shiftKey) return false
  if (wantsAlt !== event.altKey) return false
  return event.key.toLowerCase() === key
}

export class PluginRegistry {
  plugins = new Map()
  commands = new Map()
  listeners = new Set()
  cb

  constructor(callbacks) {
    this.cb = callbacks
  }

  snapshot() {
    return {
      plugins: [...this.plugins.values()].map((entry) => ({
        id: entry.plugin.id,
        name: entry.plugin.name,
        description: entry.plugin.description,
        enabled: entry.enabled,
      })),
      commands: [...this.commands.values()].map((command) => ({
        id: command.id,
        title: command.title,
        shortcut: command.shortcut,
        pluginId: command.pluginId,
      })),
    }
  }

  registerPlugin(plugin) {
    // 同 id 重复注册时先完整卸载，避免残留样式、监听器和命令。
    if (this.plugins.has(plugin.id)) this.unload(plugin.id)
    const stored = readEnabledState()
    const entry = {
      plugin,
      // 目标站点首次注册只启用「插入时间戳」，其余插件需用户手动开启。
      enabled: stored[plugin.id] ?? plugin.id === 'insert-timestamp',
      cleanups: [],
    }
    this.plugins.set(plugin.id, entry)
    if (entry.enabled) this.load(plugin.id)
    this.cb.onStateChange()
  }

  setEnabled(id, enabled) {
    const entry = this.plugins.get(id)
    if (!entry || entry.enabled === enabled) return
    entry.enabled = enabled
    const stored = readEnabledState()
    stored[id] = enabled
    localStorage.setItem(PLUGINS_STORAGE_KEY, JSON.stringify(stored))
    if (enabled) this.load(id)
    else this.unload(id)
    this.cb.onStateChange()
  }

  runCommand(id) {
    this.commands.get(id)?.run()
  }

  dispatchShortcut(event) {
    for (const command of this.commands.values()) {
      if (command.shortcut && matchShortcut(event, command.shortcut)) {
        event.preventDefault()
        command.run()
        return true
      }
    }
    return false
  }

  emitDocChanged(markdown) {
    this.listeners.forEach((listener) => listener(markdown))
  }

  destroy() {
    ;[...this.plugins.keys()].forEach((id) => this.unload(id))
    this.listeners.clear()
  }

  load(id) {
    const entry = this.plugins.get(id)
    if (!entry) return
    const api = this.buildAPI(entry)
    try {
      entry.plugin.onLoad(api)
    } catch (error) {
      console.error(`[sujian] 插件 ${id} 加载失败`, error)
      this.cb.notify(`插件「${entry.plugin.name}」加载失败`)
    }
  }

  unload(id) {
    const entry = this.plugins.get(id)
    if (!entry) return
    try {
      entry.plugin.onUnload?.()
    } catch (error) {
      console.error(`[sujian] 插件 ${id} 卸载失败`, error)
    }
    entry.cleanups.forEach((cleanup) => cleanup())
    entry.cleanups = []
    ;[...this.commands.entries()]
      .filter(([, command]) => command.pluginId === id)
      .forEach(([commandId]) => this.commands.delete(commandId))
  }

  buildAPI(entry) {
    const storagePrefix = `sujian:plugin:${entry.plugin.id}:`
    return {
      getMarkdown: this.cb.getMarkdown,
      setMarkdown: this.cb.setMarkdown,
      insertText: this.cb.insertText,
      notify: this.cb.notify,
      on: (event, listener) => {
        this.listeners.add(listener)
        const off = () => this.listeners.delete(listener)
        entry.cleanups.push(off)
        return off
      },
      registerCommand: (command) => {
        this.commands.set(command.id, { ...command, pluginId: entry.plugin.id })
        entry.cleanups.push(() => {
          this.commands.delete(command.id)
          this.cb.onStateChange()
        })
        this.cb.onStateChange()
      },
      addStyle: (css) => {
        const style = document.createElement('style')
        style.dataset.sujianPlugin = entry.plugin.id
        style.textContent = css
        document.head.appendChild(style)
        const remove = () => style.remove()
        entry.cleanups.push(remove)
        return remove
      },
      storage: {
        get: (key) => localStorage.getItem(storagePrefix + key),
        set: (key, value) => localStorage.setItem(storagePrefix + key, value),
      },
    }
  }
}

export { PLUGINS_STORAGE_KEY }
