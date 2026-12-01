<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Cloud,
  CodeXml,
  FilePlusCorner,
  FileText,
  FolderOpen,
  Monitor,
  Moon,
  Palette,
  PanelLeft,
  RefreshCw,
  Save,
  Settings2,
  Smartphone,
  Sun
} from 'lucide-vue-next'
import Sidebar from './components/Sidebar.vue'
import CrepeEditor from './components/CrepeEditor.vue'
import StatusBar from './components/StatusBar.vue'
import PluginMenu from './components/PluginMenu.vue'
import ExportMenu from './components/ExportMenu.vue'
import ExportPreviewDialog from './components/ExportPreviewDialog.vue'
import ThemeSheet from './components/ThemeSheet.vue'
import ImageBedDialog from './components/ImageBedDialog.vue'
import WebDavDialog from './components/WebDavDialog.vue'
import ToastHost from './components/ToastHost.vue'
import { WELCOME_MARKDOWN } from './lib/welcome.js'
import {
  createDocument,
  createFolder,
  deleteDocument,
  deleteFolder,
  getContent,
  getAllDocs,
  getFolders,
  loadLibrary,
  moveDocument,
  renameDocument,
  renameFolder,
  setCurrentId,
  setStorageErrorListener,
  sortByUpdatedAt,
  updateDocumentContent
} from './lib/documentStore.js'
import {
  buildExportHtml,
  buildToutiaoExportHtml,
  buildWechatExportHtml,
  computeStats,
  downloadBlob,
  extractOutline,
  printHtml,
  titleFromMarkdown
} from './lib/markdown.js'
import { applyTheme, loadTheme, saveTheme } from './lib/theme.js'
import { builtinPlugins } from './lib/plugins/builtin.js'
import { PluginRegistry } from './lib/pluginRegistry.js'
import {
  WEBDAV_AUTO_SYNC_INTERVAL,
  loadWebDavSettings,
  saveLastSync,
  summarizeSync,
  syncNow
} from './lib/webdav.js'
import { toast } from './lib/toast.js'

const COLLAPSED_KEY = 'moxie:ui:collapsed'
const DARK_KEY = 'moxie:dark'

const loading = ref(true)
const storageError = ref('')
const docs = ref([])
const currentId = ref('')
const content = ref('')
const folders = ref([])
const collapsedFolders = ref(new Set(readCollapsed()))
const sidebarOpen = ref(false)
const renamingDocId = ref(null)
const renamingFolderId = ref(null)
const creatingFolder = ref(false)
const mode = ref('write')
const dark = ref(localStorage.getItem(DARK_KEY) === '1')
const theme = ref(loadTheme())
const themeOpen = ref(false)
const imageBedOpen = ref(false)
const webDavOpen = ref(false)
const exportPreviewOpen = ref(false)
const exportPreviewTarget = ref('')
const exportPreviewHtml = ref('')
const exportPreviewLoading = ref(false)
const exportPreviewError = ref('')
const styleType = ref('normal')
const mainPreviewHtml = ref('')
const mainPreviewLoading = ref(false)
const mainPreviewError = ref('')
const syncing = ref(false)
const savedAt = ref(null)
const saveFailed = ref(false)
const editorKey = ref(0)
const editorRef = ref(null)
const sourceRef = ref(null)
const fileInputRef = ref(null)
const dragActive = ref(false)
const pluginVersion = ref(0)

let saveTimer = null
let autoSyncTimer = null
let mainPreviewTimer = null
let syncInFlight = false
let destroyed = false
let mainPreviewRequestId = 0

const MAIN_PREVIEW_MOBILE_OVERRIDE_CSS = `<style id="moxie-main-mobile-preview-override">
  body {
    background: #ffffff !important;
    padding: 0 !important;
  }
  main {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 14px 16px 24px !important;
    box-sizing: border-box !important;
    min-height: 100vh;
  }
  #wenyan {
    background: transparent !important;
    border-radius: 0 !important;
    padding: 14px 0 20px !important;
  }
</style>`

function readCollapsed() {
  try {
    return JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? '[]')
  } catch {
    return []
  }
}

const registry = new PluginRegistry({
  getMarkdown: () => content.value,
  setMarkdown(markdown) {
    content.value = markdown
    mode.value = 'write'
    editorKey.value += 1
  },
  insertText(text) {
    if (mode.value === 'write') {
      editorRef.value?.insertText(text)
      return
    }
    const textarea = sourceRef.value
    if (!textarea) return
    const start = textarea.selectionStart
    content.value = content.value.slice(0, start) + text + content.value.slice(textarea.selectionEnd)
    requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(start + text.length, start + text.length)
    })
  },
  notify: (message) => toast(message),
  onStateChange: () => {
    pluginVersion.value += 1
  }
})

function setPluginEnabled(id, enabled) {
  registry.setEnabled(id, enabled)
}

function runPluginCommand(id) {
  registry.runCommand(id)
}

const pluginSnapshot = computed(() => {
  void pluginVersion.value
  return registry.snapshot()
})
const outline = computed(() => extractOutline(content.value))
const stats = computed(() => computeStats(content.value))
const currentDoc = computed(() => docs.value.find((doc) => doc.id === currentId.value))
const title = computed(() => currentDoc.value?.title ?? titleFromMarkdown(content.value))
const exportPreviewDevice = computed(() => theme.value.exportStyle?.previewDevice || 'web')
const exportPreviewPlatformLabel = computed(() => {
  if (exportPreviewTarget.value === 'toutiao') return '今日头条'
  if (exportPreviewTarget.value === 'wechat') return '微信公众号'
  return '平台'
})
const showMainPlatformPreview = computed(
  () => mode.value === 'write' && styleType.value !== 'normal'
)
const mainPreviewPlatformLabel = computed(() =>
  styleType.value === 'toutiao' ? '今日头条' : '微信公众号'
)
const mainPreviewHtmlForFrame = computed(() => {
  if (!mainPreviewHtml.value) return ''
  if (exportPreviewDevice.value !== 'mobile') return mainPreviewHtml.value
  if (mainPreviewHtml.value.includes('id="moxie-main-mobile-preview-override"')) {
    return mainPreviewHtml.value
  }
  if (mainPreviewHtml.value.includes('</head>')) {
    return mainPreviewHtml.value.replace('</head>', `${MAIN_PREVIEW_MOBILE_OVERRIDE_CSS}</head>`)
  }
  return `${MAIN_PREVIEW_MOBILE_OVERRIDE_CSS}${mainPreviewHtml.value}`
})
const mainPreviewFrameClass = computed(() => {
  if (exportPreviewDevice.value === 'mobile') {
    return 'mx-auto h-[calc(100dvh-188px)] min-h-[560px] w-[360px] max-w-full rounded-[28px] border border-border bg-background shadow-[0_10px_28px_hsl(var(--foreground)/0.14)]'
  }
  return 'h-[calc(100dvh-188px)] min-h-[560px] w-full rounded-lg border border-border bg-background shadow-sm'
})

watch(
  dark,
  (value) => {
    document.documentElement.classList.toggle('dark', value)
    localStorage.setItem(DARK_KEY, value ? '1' : '0')
  },
  { immediate: true }
)

watch(
  theme,
  (value) => {
    applyTheme(value, dark.value)
    saveTheme(value)
  },
  { deep: true, immediate: true }
)

watch(dark, (value) => applyTheme(theme.value, value))

watch(collapsedFolders, (value) => {
  localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...value]))
}, { deep: true })

watch(content, (markdown) => {
  registry.emitDocChanged(markdown)
  scheduleSave(markdown)
  if (showMainPlatformPreview.value) scheduleMainPreview()
})

watch(
  () => theme.value.exportStyle,
  () => {
    if (showMainPlatformPreview.value) scheduleMainPreview()
    if (!exportPreviewOpen.value || !exportPreviewTarget.value) return
    void refreshExportPreview()
  },
  { deep: true }
)

watch(styleType, (next) => {
  if (next === 'normal') {
    resetMainPreview()
    return
  }
  scheduleMainPreview()
})

watch(mode, (next) => {
  if (next !== 'write') return
  if (styleType.value !== 'normal') scheduleMainPreview()
})

function scheduleSave(markdown) {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = null
    persist(markdown)
  }, 600)
}

function persist(markdown = content.value) {
  if (!currentId.value) return
  try {
    docs.value = updateDocumentContent(docs.value, currentId.value, markdown)
    savedAt.value = Date.now()
    saveFailed.value = false
  } catch {
    saveFailed.value = true
  }
}

function flushPendingSave() {
  if (!saveTimer) return
  clearTimeout(saveTimer)
  saveTimer = null
  persist()
}

async function reloadLibrary() {
  clearTimeout(saveTimer)
  saveTimer = null
  const next = sortByUpdatedAt(getAllDocs())
  docs.value = next
  folders.value = getFolders()

  if (!next.some((doc) => doc.id === currentId.value)) {
    let target = next[0]
    if (!target) {
      const created = createDocument('')
      docs.value = created.docs
      target = created.meta
    }
    setCurrentId(target.id)
    currentId.value = target.id
    content.value = getContent(target.id)
    mode.value = 'write'
    editorKey.value += 1
    return
  }

  const nextContent = getContent(currentId.value)
  if (nextContent !== content.value) {
    content.value = nextContent
    editorKey.value += 1
  }
}

async function performSync() {
  if (syncInFlight) return
  const settings = loadWebDavSettings()
  if (!settings.url.trim() || !settings.username.trim()) {
    toast.error('请先在同步设置中填写服务器地址与用户名')
    webDavOpen.value = true
    return
  }
  syncing.value = true
  flushPendingSave()
  syncInFlight = true
  try {
    const result = await syncNow(settings)
    const summary = summarizeSync(result)
    saveLastSync({ at: Date.now(), ok: result.errors.length === 0, summary })
    if (result.errors.length) {
      const suffix = result.errors.length > 1 ? ` 等 ${result.errors.length} 项` : ''
      toast.warning('同步完成，部分项目失败', {
        description: `${result.errors[0]}${suffix}`,
        duration: 8000
      })
    } else {
      toast.success('同步完成', { description: summary })
    }
    await reloadLibrary()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    saveLastSync({ at: Date.now(), ok: false, summary: message })
    toast.error('同步失败', { description: message, duration: 8000 })
  } finally {
    syncing.value = false
    syncInFlight = false
  }
}

function selectDoc(id) {
  if (id === currentId.value) return
  flushPendingSave()
  setCurrentId(id)
  currentId.value = id
  content.value = getContent(id)
  mode.value = 'write'
  editorKey.value += 1
}

function newDocument(markdown = '', titleValue, folderId) {
  flushPendingSave()
  const created = createDocument(markdown, titleValue, folderId)
  docs.value = created.docs
  setCurrentId(created.meta.id)
  currentId.value = created.meta.id
  content.value = markdown
  mode.value = 'write'
  editorKey.value += 1
}

function removeDocument(id) {
  const target = docs.value.find((doc) => doc.id === id)
  if (!target) return
  if (!window.confirm(`删除「${target.title}」？此操作不可撤销。`)) return
  flushPendingSave()
  let next = deleteDocument(docs.value, id)
  if (next.length === 0) {
    const created = createDocument('')
    next = created.docs
    setCurrentId(created.meta.id)
    currentId.value = created.meta.id
    content.value = ''
    editorKey.value += 1
  }
  docs.value = next
  if (id === currentId.value) {
    const target2 = next[0]
    setCurrentId(target2.id)
    currentId.value = target2.id
    content.value = getContent(target2.id)
    mode.value = 'write'
    editorKey.value += 1
  }
  toast('已删除文档')
}

function commitRenameDoc(id, nextTitle) {
  docs.value = renameDocument(docs.value, id, nextTitle)
  renamingDocId.value = null
}

function commitMoveDoc(id, folderId) {
  docs.value = moveDocument(docs.value, id, folderId)
}

function toggleFolder(id) {
  const next = new Set(collapsedFolders.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  collapsedFolders.value = next
}

function commitCreateFolder(name) {
  createFolder(name)
  folders.value = getFolders()
  creatingFolder.value = false
}

function commitRenameFolder(id, name) {
  folders.value = renameFolder(id, name)
  renamingFolderId.value = null
}

function removeFolder(folder) {
  const count = docs.value.filter((doc) => doc.folderId === folder.id).length
  const hint = count ? `其中 ${count} 篇文档会移回未分组。` : ''
  if (!window.confirm(`删除文件夹「${folder.name}」？${hint}`)) return
  docs.value = deleteFolder(docs.value, folder.id)
  folders.value = getFolders()
  toast('已删除文件夹')
}

function importFile(file) {
  if (!file) return
  file.text().then((markdown) => {
    newDocument(markdown, file.name.replace(/\.(md|markdown|txt)$/i, ''))
    toast(`已导入「${file.name}」`)
  })
}

function saveFile() {
  downloadBlob(`${title.value}.md`, content.value)
}

async function exportHtml() {
  try {
    const html = await buildExportHtml(title.value, content.value)
    downloadBlob(`${title.value}.html`, html, 'text/html')
  } catch (error) {
    toast.error('HTML 导出失败', {
      description: error instanceof Error ? error.message : '请稍后重试。'
    })
  }
}

async function buildPlatformExportHtml(platform) {
  const exportStyle = theme.value.exportStyle || {}

  if (platform === 'toutiao') {
    return buildToutiaoExportHtml(title.value, content.value, {
      styleId: exportStyle.toutiaoStyleId,
      toutiaoParagraph: exportStyle.toutiaoParagraph,
      toutiaoCode: exportStyle.toutiaoCode
    })
  }

  if (platform === 'wechat') {
    return buildWechatExportHtml(title.value, content.value, {
      styleId: exportStyle.wechatStyleId,
      codeThemeId: exportStyle.wechatCodeThemeId,
      wechatFeatures: exportStyle.wechatFeatures,
      wechatTypography: exportStyle.wechatTypography
    })
  }

  throw new Error('不支持的导出平台')
}

function setStyleType(nextType) {
  if (!['normal', 'toutiao', 'wechat'].includes(nextType)) {
    styleType.value = 'normal'
    return
  }
  styleType.value = nextType
}

function resetMainPreview() {
  mainPreviewRequestId += 1
  if (mainPreviewTimer) {
    clearTimeout(mainPreviewTimer)
    mainPreviewTimer = null
  }
  mainPreviewLoading.value = false
  mainPreviewError.value = ''
  mainPreviewHtml.value = ''
}

function scheduleMainPreview() {
  if (!showMainPlatformPreview.value) {
    resetMainPreview()
    return
  }

  if (mainPreviewTimer) clearTimeout(mainPreviewTimer)
  mainPreviewTimer = setTimeout(() => {
    mainPreviewTimer = null
    void refreshMainPreview()
  }, 140)
}

async function refreshMainPreview() {
  if (!showMainPlatformPreview.value) return

  const platform = styleType.value
  const requestId = ++mainPreviewRequestId
  mainPreviewLoading.value = true
  mainPreviewError.value = ''

  try {
    const html = await buildPlatformExportHtml(platform)
    if (requestId !== mainPreviewRequestId) return
    mainPreviewHtml.value = html
  } catch (error) {
    if (requestId !== mainPreviewRequestId) return
    mainPreviewHtml.value = ''
    mainPreviewError.value = error instanceof Error ? error.message : '预览生成失败，请稍后重试。'
  } finally {
    if (requestId === mainPreviewRequestId) {
      mainPreviewLoading.value = false
    }
  }
}

async function refreshExportPreview() {
  if (!exportPreviewTarget.value) return

  exportPreviewLoading.value = true
  exportPreviewError.value = ''
  try {
    exportPreviewHtml.value = await buildPlatformExportHtml(exportPreviewTarget.value)
  } catch (error) {
    exportPreviewHtml.value = ''
    exportPreviewError.value = error instanceof Error ? error.message : '预览生成失败，请稍后重试。'
  } finally {
    exportPreviewLoading.value = false
  }
}

function setExportPreviewOpen(value) {
  exportPreviewOpen.value = value
  if (value) return

  exportPreviewTarget.value = ''
  exportPreviewHtml.value = ''
  exportPreviewError.value = ''
  exportPreviewLoading.value = false
}

function setExportPreviewDevice(device) {
  theme.value = {
    ...theme.value,
    exportStyle: {
      ...theme.value.exportStyle,
      previewDevice: device
    }
  }
}

async function openExportPreview(platform) {
  exportPreviewTarget.value = platform
  exportPreviewOpen.value = true
  await refreshExportPreview()
}

function confirmExportPreview() {
  if (!exportPreviewHtml.value || !exportPreviewTarget.value) return

  if (exportPreviewTarget.value === 'toutiao') {
    downloadBlob(`${title.value}-今日头条.html`, exportPreviewHtml.value, 'text/html')
    toast('已导出今日头条 HTML')
    return
  }

  if (exportPreviewTarget.value === 'wechat') {
    downloadBlob(`${title.value}-微信公众号.html`, exportPreviewHtml.value, 'text/html')
    toast('已导出微信公众号 HTML')
  }
}

async function exportToutiaoHtml() {
  await openExportPreview('toutiao')
}

async function exportWechatHtml() {
  await openExportPreview('wechat')
}

async function exportPdf() {
  try {
    const html = await buildExportHtml(title.value, content.value)
    printHtml(html)
    toast('已在打印对话框中选择「另存为 PDF」即可导出')
  } catch (error) {
    toast.error('PDF 导出失败', {
      description: error instanceof Error ? error.message : '请稍后重试。'
    })
  }
}

function jumpHeading(item) {
  if (mode.value === 'write') {
    editorRef.value?.scrollToHeading(item.text)
    return
  }
  const textarea = sourceRef.value
  if (!textarea) return
  let offset = 0
  const lines = content.value.split('\n')
  for (let index = 0; index < item.line; index += 1) offset += lines[index].length + 1
  textarea.focus()
  textarea.setSelectionRange(offset, offset)
  textarea.scrollTop = Math.max(0, item.line * 26 - textarea.clientHeight / 2)
}

function toggleSource() {
  if (mode.value === 'source') editorKey.value += 1
  mode.value = mode.value === 'write' ? 'source' : 'write'
}

function onWindowKeydown(event) {
  if (registry.dispatchShortcut(event)) return
  const modifier = event.metaKey || event.ctrlKey
  if (modifier && event.key.toLowerCase() === 's') {
    event.preventDefault()
    saveFile()
    return
  }
  if (modifier && event.key === '/') {
    event.preventDefault()
    toggleSource()
  }
}

function onDragOver(event) {
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  dragActive.value = true
}

function onDragLeave(event) {
  if (event.relatedTarget) return
  dragActive.value = false
}

function onDrop(event) {
  event.preventDefault()
  dragActive.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file && /\.(md|markdown|txt)$/i.test(file.name)) importFile(file)
}

function onFileChange(event) {
  const file = event.target.files?.[0]
  if (file) importFile(file)
  event.target.value = ''
}

onMounted(async () => {
  document.documentElement.classList.toggle('dark', dark.value)
  applyTheme(theme.value, dark.value)
  setStorageErrorListener(() => {
    saveFailed.value = true
  })

  window.addEventListener('keydown', onWindowKeydown)
  window.addEventListener('dragover', onDragOver)
  window.addEventListener('dragleave', onDragLeave)
  window.addEventListener('drop', onDrop)

  try {
    const snapshot = await loadLibrary(WELCOME_MARKDOWN)
    if (destroyed) return
    docs.value = snapshot.docs
    currentId.value = snapshot.currentId
    content.value = snapshot.content
    folders.value = snapshot.folders
    loading.value = false
  } catch (error) {
    if (destroyed) return
    storageError.value = error instanceof Error ? error.message : String(error)
    loading.value = false
    return
  }

  builtinPlugins.forEach((plugin) => registry.registerPlugin(plugin))
  window.moxie = {
    registerPlugin: (plugin) => registry.registerPlugin(plugin)
  }
  registry.emitDocChanged(content.value)

  autoSyncTimer = setInterval(() => {
    const settings = loadWebDavSettings()
    if (settings.autoSync && settings.url.trim() && settings.username.trim() && !syncInFlight) {
      performSync()
    }
  }, WEBDAV_AUTO_SYNC_INTERVAL)
})

onBeforeUnmount(() => {
  destroyed = true
  clearTimeout(saveTimer)
  clearTimeout(mainPreviewTimer)
  clearInterval(autoSyncTimer)
  window.removeEventListener('keydown', onWindowKeydown)
  window.removeEventListener('dragover', onDragOver)
  window.removeEventListener('dragleave', onDragLeave)
  window.removeEventListener('drop', onDrop)
  registry.destroy()
})
</script>

<template>
  <div v-if="storageError" class="flex h-dvh flex-col items-center justify-center gap-3 bg-background px-8 text-center">
    <p class="text-lg font-medium">本地存储初始化失败</p>
    <p class="max-w-md text-sm text-muted-foreground">{{ storageError }}</p>
    <p class="max-w-md text-sm text-muted-foreground">
      请确认浏览器允许使用 IndexedDB（无痕模式或禁用了站点数据时会失败），然后刷新重试。
    </p>
  </div>
  <div v-else-if="loading" class="flex h-dvh items-center justify-center bg-background">
    <p class="font-serif text-2xl tracking-widest text-muted-foreground">墨写</p>
  </div>
  <div v-else class="flex h-dvh bg-background text-foreground">
    <Sidebar
      :open="sidebarOpen"
      :docs="docs"
      :folders="folders"
      :current-id="currentId"
      :collapsed-folders="collapsedFolders"
      :outline="outline"
      :renaming-doc-id="renamingDocId"
      :renaming-folder-id="renamingFolderId"
      :creating-folder="creatingFolder"
      @toggle-folder="toggleFolder"
      @start-create-folder="creatingFolder = true"
      @create-folder="commitCreateFolder"
      @cancel-create-folder="creatingFolder = false"
      @new-doc="newDocument('', undefined, $event)"
      @select="selectDoc"
      @start-rename-doc="renamingDocId = $event"
      @rename-doc="commitRenameDoc"
      @cancel-rename-doc="renamingDocId = null"
      @move-doc="commitMoveDoc"
      @delete-doc="removeDocument"
      @start-rename-folder="renamingFolderId = $event"
      @rename-folder="commitRenameFolder"
      @cancel-rename-folder="renamingFolderId = null"
      @delete-folder="removeFolder"
      @jump-heading="jumpHeading"
    />

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-12 shrink-0 items-center gap-0 border-b border-border px-1 md:gap-1 md:px-2">
        <ToolbarButton
          :label="sidebarOpen ? '收起侧栏' : '展开侧栏'"
          @click="sidebarOpen = !sidebarOpen"
        >
          <PanelLeft :size="17" />
        </ToolbarButton>
        <div class="mx-1 h-4 w-px bg-border md:mx-2" />
        <h1 class="min-w-8 flex-1 truncate px-1 text-xs font-medium md:min-w-0 md:text-sm" :title="title">
          <span class="md:hidden">墨写</span>
          <span class="hidden md:inline">{{ title }}</span>
        </h1>
        <ToolbarButton label="新建文档" @click="newDocument('')">
          <FilePlusCorner :size="17" />
        </ToolbarButton>
        <ToolbarButton label="打开 .md 文件（也可直接拖入）" @click="fileInputRef?.click()">
          <FolderOpen :size="17" />
        </ToolbarButton>
        <ToolbarButton label="保存为 Markdown（Ctrl/⌘+S）" class="hidden md:flex" @click="saveFile">
          <Save :size="17" />
        </ToolbarButton>
        <ExportMenu
          @export-html="exportHtml"
          @export-toutiao="exportToutiaoHtml"
          @export-wechat="exportWechatHtml"
        />
        <ToolbarButton label="导出 PDF（通过浏览器打印）" class="hidden md:flex" @click="exportPdf">
          <FileText :size="17" />
        </ToolbarButton>
        <div class="mx-2 hidden h-4 w-px bg-border md:block" />
        <PluginMenu
          :plugins="pluginSnapshot.plugins"
          :commands="pluginSnapshot.commands"
          @toggle="setPluginEnabled"
          @run="runPluginCommand"
        />
        <ToolbarButton
          :label="mode === 'write' ? '切换到源码模式（Ctrl/⌘+/）' : '返回所见即所得（Ctrl/⌘+/）'"
          :active="mode === 'source'"
          @click="toggleSource"
        >
          <CodeXml :size="17" />
        </ToolbarButton>
        <ToolbarButton label="主题编辑器" @click="themeOpen = true">
          <Palette :size="17" />
        </ToolbarButton>
        <ToolbarButton label="WebDAV 同步" @click="webDavOpen = true">
          <Cloud :size="17" />
        </ToolbarButton>
        <ToolbarButton label="图床设置" @click="imageBedOpen = true">
          <Settings2 :size="17" />
        </ToolbarButton>
        <ToolbarButton
          :label="dark ? '切换到浅色' : '切换到深色'"
          @click="dark = !dark"
        >
          <Sun v-if="dark" :size="17" />
          <Moon v-else :size="17" />
        </ToolbarButton>
      </header>

      <main class="min-h-0 flex-1">
        <div v-if="mode === 'write'" class="h-full overflow-y-auto" data-scroll-root>
          <div
            v-if="styleType === 'normal'"
            class="mx-auto w-full"
            :style="{ maxWidth: 'var(--mx-content-width, 860px)' }"
          >
            <CrepeEditor
              :key="editorKey"
              ref="editorRef"
              :default-value="content"
              @change="content = $event"
            />
          </div>

          <div v-else class="flex h-full flex-col">
            <div class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-background/85 px-4 py-2 backdrop-blur md:px-6">
              <div class="text-xs font-medium tracking-[0.2px] text-muted-foreground">
                {{ mainPreviewPlatformLabel }}样式 · 主界面预览
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  :class="[
                    'inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs transition-colors',
                    exportPreviewDevice === 'web'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  ]"
                  aria-label="切换为网页预览"
                  @click="setExportPreviewDevice('web')"
                >
                  <Monitor class="h-3.5 w-3.5" />
                  Web
                </button>
                <button
                  type="button"
                  :class="[
                    'inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs transition-colors',
                    exportPreviewDevice === 'mobile'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  ]"
                  aria-label="切换为手机预览"
                  @click="setExportPreviewDevice('mobile')"
                >
                  <Smartphone class="h-3.5 w-3.5" />
                  手机
                </button>
                <button
                  type="button"
                  class="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="刷新主界面预览"
                  @click="refreshMainPreview"
                >
                  <RefreshCw class="h-3.5 w-3.5" />
                  刷新
                </button>
                <button
                  type="button"
                  class="inline-flex h-8 items-center rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="返回普通样式编辑"
                  @click="setStyleType('normal')"
                >
                  返回编辑
                </button>
              </div>
            </div>

            <div class="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6">
              <div
                class="mx-auto w-full"
                :style="{ maxWidth: exportPreviewDevice === 'mobile' ? '520px' : 'var(--mx-content-width, 860px)' }"
              >
                <div
                  v-if="mainPreviewLoading"
                  class="flex h-[calc(100dvh-188px)] min-h-[560px] items-center justify-center text-sm text-muted-foreground"
                >
                  正在生成预览...
                </div>

                <div
                  v-else-if="mainPreviewError"
                  class="flex h-[calc(100dvh-188px)] min-h-[560px] items-center justify-center px-8 text-center text-sm text-destructive"
                >
                  {{ mainPreviewError }}
                </div>

                <iframe
                  v-else-if="mainPreviewHtmlForFrame"
                  :class="mainPreviewFrameClass"
                  :srcdoc="mainPreviewHtmlForFrame"
                  title="主界面样式预览"
                  sandbox="allow-same-origin"
                />

                <div
                  v-else
                  class="flex h-[calc(100dvh-188px)] min-h-[560px] items-center justify-center text-sm text-muted-foreground"
                >
                  暂无预览内容
                </div>
              </div>
            </div>
          </div>
        </div>
        <textarea
          v-else
          ref="sourceRef"
          :value="content"
          spellcheck="false"
          aria-label="Markdown 源码"
          :style="{ paddingInline: 'max(24px, calc(50% - var(--mx-content-width, 860px) / 2))' }"
          class="block h-full w-full resize-none bg-background py-10 font-mono text-[14px] leading-[26px] text-foreground outline-none"
          @input="content = $event.target.value"
        />
      </main>

      <StatusBar
        :words="stats.words"
        :lines="stats.lines"
        :read-minutes="stats.readMinutes"
        :saved-at="savedAt"
        :save-failed="saveFailed"
        :source-mode="mode === 'source'"
      />
    </div>

    <input
      ref="fileInputRef"
      type="file"
      accept=".md,.markdown,.txt"
      class="hidden"
      @change="onFileChange"
    />

    <div
      v-if="dragActive"
      class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/80"
    >
      <div class="rounded-xl border-2 border-dashed border-foreground/40 px-10 py-8 text-lg font-medium">
        松开以打开 .md 文件
      </div>
    </div>

    <ToastHost />
    <ImageBedDialog v-if="imageBedOpen" :open="true" @update:open="imageBedOpen = $event" />
    <WebDavDialog
      v-if="webDavOpen"
      :open="true"
      :syncing="syncing"
      @update:open="webDavOpen = $event"
      @sync-now="performSync"
    />
    <ThemeSheet
      :open="themeOpen"
      :theme="theme"
      :dark="dark"
      :style-type="styleType"
      @update:open="themeOpen = $event"
      @update:style-type="setStyleType"
      @change="theme = $event"
    />
    <ExportPreviewDialog
      :open="exportPreviewOpen"
      :platform-label="exportPreviewPlatformLabel"
      :html="exportPreviewHtml"
      :loading="exportPreviewLoading"
      :error="exportPreviewError"
      :device="exportPreviewDevice"
      @update:open="setExportPreviewOpen"
      @update:device="setExportPreviewDevice"
      @refresh="refreshExportPreview"
      @confirm-export="confirmExportPreview"
    />
  </div>
</template>

<script>
import { defineComponent, h } from 'vue'

const ToolbarButton = defineComponent({
  name: 'ToolbarButton',
  props: {
    label: { type: String, default: '' },
    active: { type: Boolean, default: false }
  },
  emits: ['click'],
  setup(props, { slots, emit }) {
    return () =>
      h(
        'button',
        {
          type: 'button',
          title: props.label,
          'aria-label': props.label,
          // 目标站激活态直接替换 text-muted-foreground，而不是两者并存依赖生成顺序。
          class: [
            'flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground active:scale-95 md:h-9 md:w-9',
            props.active ? 'bg-muted text-foreground' : 'text-muted-foreground'
          ],
          onClick: (event) => emit('click', event)
        },
        slots.default?.()
      )
  }
})

export default { components: { ToolbarButton } }
</script>
