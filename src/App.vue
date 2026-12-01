<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Cloud,
  CodeXml,
  FilePlusCorner,
  FileText,
  FolderOpen,
  Moon,
  Palette,
  PanelLeft,
  Save,
  Settings2,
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
  resolveToutiaoPreviewTheme,
  resolveWechatPreviewTheme,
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
let syncInFlight = false
let destroyed = false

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

const editorStageClass = computed(() => {
  if (styleType.value === 'toutiao') {
    const toutiaoCode = theme.value.exportStyle?.toutiaoCode || {}
    return [
      'editor-stage--platform',
      'editor-stage--toutiao',
      !toutiaoCode.followTheme && toutiaoCode.macStyle ? 'editor-stage--toutiao-mac-code' : ''
    ]
  }

  if (styleType.value === 'wechat') {
    const features = theme.value.exportStyle?.wechatFeatures || {}
    const typography = theme.value.exportStyle?.wechatTypography || {}
    return [
      'editor-stage--platform',
      'editor-stage--wechat',
      features.headingCenter ? 'editor-stage--wechat-heading-center' : '',
      features.macCodeBlock ? 'editor-stage--wechat-mac-code' : '',
      features.codeLineNumbers ? 'editor-stage--wechat-code-lines' : '',
      features.codeHorizontalScroll ? 'editor-stage--wechat-code-scroll' : '',
      typography.paragraphIndent ? 'editor-stage--wechat-indent' : ''
    ]
  }

  return []
})

const editorStageStyle = computed(() => {
  if (styleType.value === 'normal') {
    return { maxWidth: 'var(--mx-content-width, 860px)' }
  }

  const exportStyle = theme.value.exportStyle || {}

  if (styleType.value === 'toutiao') {
    const previewTheme = resolveToutiaoPreviewTheme({
      styleId: exportStyle.toutiaoStyleId,
      toutiaoParagraph: exportStyle.toutiaoParagraph,
      toutiaoCode: exportStyle.toutiaoCode
    })

    const paragraph = previewTheme.paragraph
    const code = previewTheme.code
    const codeTheme = code.theme
    const codeFollowTheme = code.followTheme

    return {
      '--mx-platform-page-bg': previewTheme.vars['--tt-page-bg'],
      '--mx-platform-card-bg': previewTheme.vars['--tt-card-bg'],
      '--mx-platform-text': previewTheme.vars['--tt-text'],
      '--mx-platform-heading': previewTheme.vars['--tt-heading'],
      '--mx-platform-accent': previewTheme.vars['--tt-accent'],
      '--mx-platform-link': previewTheme.vars['--tt-link'],
      '--mx-platform-muted': previewTheme.vars['--tt-quote-text'],
      '--mx-platform-border': previewTheme.vars['--tt-table-border'],
      '--mx-platform-divider': previewTheme.vars['--tt-divider'],
      '--mx-platform-inline-bg': previewTheme.vars['--tt-code-bg'],
      '--mx-platform-body-font': paragraph.fontStack,
      '--mx-platform-body-size': `${paragraph.fontSize}px`,
      '--mx-platform-body-weight': String(paragraph.fontWeight),
      '--mx-platform-letter-spacing': `${paragraph.letterSpacingPx}px`,
      '--mx-platform-line-height': String(paragraph.lineHeight),
      '--mx-platform-paragraph-gap': `${paragraph.paragraphSpacingEm}em`,
      '--mx-platform-code-bg': codeFollowTheme ? previewTheme.vars['--tt-code-bg'] : codeTheme.panelBg,
      '--mx-platform-code-border': codeFollowTheme
        ? previewTheme.vars['--tt-code-border']
        : codeTheme.panelBorder,
      '--mx-platform-code-bar-bg': codeFollowTheme ? previewTheme.vars['--tt-code-bg'] : codeTheme.barBg,
      '--mx-platform-code-bar-border': codeFollowTheme
        ? previewTheme.vars['--tt-code-border']
        : codeTheme.barBorder,
      '--mx-platform-code-bar-text': codeFollowTheme
        ? previewTheme.vars['--tt-quote-text']
        : codeTheme.barText,
      '--mx-platform-code-text': codeFollowTheme ? previewTheme.vars['--tt-text'] : codeTheme.codeText,
      '--mx-platform-code-size': `${codeFollowTheme ? 12 : code.fontSize}px`,
      '--mx-platform-code-line-height': '1.75',
      '--mx-platform-dot-red': '#ff5f57',
      '--mx-platform-dot-yellow': '#febc2e',
      '--mx-platform-dot-green': '#28c840'
    }
  }

  const previewTheme = resolveWechatPreviewTheme({
    styleId: exportStyle.wechatStyleId,
    codeThemeId: exportStyle.wechatCodeThemeId,
    wechatFeatures: exportStyle.wechatFeatures,
    wechatTypography: exportStyle.wechatTypography
  })

  const { typography, palette, codeTheme, features } = previewTheme
  const codeWrap = features.codeHorizontalScroll ? 'pre' : 'pre-wrap'
  const codeWordBreak = features.codeHorizontalScroll ? 'normal' : 'break-word'

  return {
    '--mx-platform-page-bg': palette.surface,
    '--mx-platform-card-bg': 'hsl(var(--background))',
    '--mx-platform-text': palette.text,
    '--mx-platform-heading': palette.heading,
    '--mx-platform-accent': palette.accent,
    '--mx-platform-accent-strong': palette.accentStrong,
    '--mx-platform-link': palette.accent,
    '--mx-platform-muted': palette.mutedText,
    '--mx-platform-border': palette.border,
    '--mx-platform-divider': palette.border,
    '--mx-platform-surface': palette.surface,
    '--mx-platform-inline-bg': palette.surface,
    '--mx-platform-table-stripe': palette.tableStripe,
    '--mx-platform-task-unchecked': palette.taskUnchecked,
    '--mx-platform-body-font': typography.bodyFont,
    '--mx-platform-heading-font': typography.headingFont,
    '--mx-platform-quote-font': typography.quoteFont,
    '--mx-platform-body-size': `${typography.bodyFontSize}px`,
    '--mx-platform-letter-spacing': `${typography.letterSpacing}px`,
    '--mx-platform-line-height': String(typography.lineHeight),
    '--mx-platform-paragraph-gap': `${typography.paragraphSpacing}px`,
    '--mx-platform-side-padding': `${typography.sidePadding}px`,
    '--mx-platform-table-size': `${typography.tableFontSize}px`,
    '--mx-platform-code-size': `${typography.codeFontSize}px`,
    '--mx-platform-code-line-height': String(typography.codeLineHeight),
    '--mx-platform-code-bg': codeTheme.panelBg,
    '--mx-platform-code-border': codeTheme.panelBorder,
    '--mx-platform-code-bar-bg': codeTheme.barBg,
    '--mx-platform-code-bar-border': codeTheme.barBorder,
    '--mx-platform-code-bar-text': codeTheme.barText,
    '--mx-platform-code-text': codeTheme.codeText,
    '--mx-platform-code-wrap': codeWrap,
    '--mx-platform-code-word-break': codeWordBreak,
    '--mx-platform-dot-red': '#ff5f57',
    '--mx-platform-dot-yellow': '#febc2e',
    '--mx-platform-dot-green': '#28c840'
  }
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
})

watch(
  () => theme.value.exportStyle,
  () => {
    if (!exportPreviewOpen.value || !exportPreviewTarget.value) return
    void refreshExportPreview()
  },
  { deep: true }
)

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
          <div class="editor-stage mx-auto w-full" :class="editorStageClass" :style="editorStageStyle">
            <CrepeEditor
              :key="editorKey"
              ref="editorRef"
              :default-value="content"
              @change="content = $event"
            />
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
      @update:styleType="setStyleType"
      @update:style-type="setStyleType"
      @update:theme="theme = $event"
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

<style scoped>
.editor-stage {
  min-height: 100%;
}

.editor-stage--platform {
  max-width: 1080px;
  min-height: 100%;
  padding: 34px 20px 20vh;
  transition: background-color 150ms ease, color 150ms ease;
}

.editor-stage--toutiao {
  background: var(--mx-platform-page-bg);
}

.editor-stage--wechat {
  background: var(--mx-platform-page-bg);
}

.editor-stage--platform :deep(.crepe-host .milkdown) {
  --crepe-color-primary: var(--mx-platform-accent, var(--crepe-color-primary));
  --crepe-color-on-background: var(--mx-platform-text, var(--crepe-color-on-background));
  --crepe-color-on-surface: var(--mx-platform-text, var(--crepe-color-on-surface));
  --crepe-color-on-surface-variant: var(--mx-platform-muted, var(--crepe-color-on-surface-variant));
  --crepe-color-outline: var(--mx-platform-border, var(--crepe-color-outline));
  --typora-text-color: var(--mx-platform-text, var(--typora-text-color));
  --typora-muted-color: var(--mx-platform-muted, var(--typora-muted-color));
  --typora-border-color: var(--mx-platform-border, var(--typora-border-color));
  --typora-heading-border-color: var(--mx-platform-divider, var(--typora-heading-border-color));
  --typora-code-background: var(--mx-platform-code-bg, var(--typora-code-background));
  --typora-code-border-color: var(--mx-platform-code-border, var(--typora-code-border-color));
  --typora-inline-code-background: var(--mx-platform-inline-bg, var(--typora-inline-code-background));
  --typora-link-color: var(--mx-platform-link, var(--typora-link-color));
}

.editor-stage--platform :deep(.crepe-host .milkdown .ProseMirror) {
  max-width: var(--mx-content-width, 860px);
  margin: 0 auto;
  background: var(--mx-platform-card-bg, hsl(var(--background)));
  border: 1px solid var(--mx-platform-border, hsl(var(--border)));
  border-radius: 12px;
  box-shadow: 0 10px 24px hsl(var(--foreground) / 0.08);
  padding: 40px 32px 30vh;
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .ProseMirror) {
  font-family: var(--mx-platform-body-font, var(--crepe-font-default));
  font-size: var(--mx-platform-body-size, 16px);
  line-height: var(--mx-platform-line-height, 1.75);
  letter-spacing: var(--mx-platform-letter-spacing, 0.3px);
  font-weight: var(--mx-platform-body-weight, 500);
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .ProseMirror p) {
  margin: 0 0 var(--mx-platform-paragraph-gap, 1em);
  line-height: inherit;
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .ProseMirror :is(h1, h2, h3, h4, h5, h6)) {
  color: var(--mx-platform-heading, var(--mx-platform-text));
  border-bottom: 0;
  font-size: 1.06em;
  line-height: 1.8;
  margin: 1.25em 0 0.75em;
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .ProseMirror :is(h1, h2, h3, h4, h5, h6)::before) {
  content: '';
  display: inline-block;
  width: 6px;
  height: 20px;
  margin-right: 8px;
  border-radius: 999px;
  background: var(--mx-platform-accent);
  vertical-align: -2px;
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .milkdown-code-block) {
  border-radius: 6px;
  border: 1px solid var(--mx-platform-code-border);
  background: var(--mx-platform-code-bg);
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .milkdown-code-block .tools) {
  border-bottom: 1px solid var(--mx-platform-code-bar-border);
  margin-bottom: 6px;
  padding-bottom: 6px;
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .milkdown-code-block .tools .language-button),
.editor-stage--toutiao :deep(.crepe-host .milkdown .milkdown-code-block .tools .tools-button-group button) {
  color: var(--mx-platform-code-bar-text);
  border-color: var(--mx-platform-code-border);
  background: var(--mx-platform-code-bar-bg);
}

.editor-stage--toutiao :deep(.crepe-host .milkdown .milkdown-code-block .cm-content) {
  color: var(--mx-platform-code-text);
  font-size: var(--mx-platform-code-size, 12px);
  line-height: var(--mx-platform-code-line-height, 1.75);
}

.editor-stage--toutiao.editor-stage--toutiao-mac-code
  :deep(.crepe-host .milkdown .milkdown-code-block .tools) {
  position: relative;
  padding-left: 52px;
}

.editor-stage--toutiao.editor-stage--toutiao-mac-code
  :deep(.crepe-host .milkdown .milkdown-code-block .tools)::before {
  content: '';
  position: absolute;
  left: 12px;
  top: 50%;
  width: 30px;
  height: 10px;
  transform: translateY(-50%);
  border-radius: 999px;
  background:
    radial-gradient(circle at 5px 5px, var(--mx-platform-dot-red) 4px, transparent 4.5px),
    radial-gradient(circle at 15px 5px, var(--mx-platform-dot-yellow) 4px, transparent 4.5px),
    radial-gradient(circle at 25px 5px, var(--mx-platform-dot-green) 4px, transparent 4.5px);
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror) {
  font-family: var(--mx-platform-body-font, var(--crepe-font-default));
  font-size: var(--mx-platform-body-size, 15px);
  line-height: var(--mx-platform-line-height, 1.85);
  letter-spacing: var(--mx-platform-letter-spacing, 0.4px);
  color: var(--mx-platform-text);
  padding-inline: calc(32px + var(--mx-platform-side-padding, 0px));
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror h1) {
  margin: 26px 0 20px;
  padding: 0 0 12px;
  border-bottom: 2px solid var(--mx-platform-accent);
  font-family: var(--mx-platform-heading-font, var(--crepe-font-default));
  color: var(--mx-platform-heading);
  font-size: 21px;
  line-height: 1.5;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror h2) {
  margin: 30px 0 16px;
  padding: 0 0 9px;
  border-bottom: 1px solid var(--mx-platform-border);
  font-family: var(--mx-platform-heading-font, var(--crepe-font-default));
  color: var(--mx-platform-heading);
  font-size: 18px;
  line-height: 1.5;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror h3) {
  margin: 22px 0 10px;
  padding-left: 10px;
  border-left: 3px solid var(--mx-platform-accent);
  font-family: var(--mx-platform-heading-font, var(--crepe-font-default));
  color: var(--mx-platform-heading);
  font-size: 16px;
  line-height: 1.5;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror h4) {
  margin: 18px 0 8px;
  font-family: var(--mx-platform-heading-font, var(--crepe-font-default));
  color: var(--mx-platform-heading);
  font-size: 15px;
  line-height: 1.55;
}

.editor-stage--wechat.editor-stage--wechat-heading-center
  :deep(.crepe-host .milkdown .ProseMirror :is(h1, h2, h3, h4)) {
  text-align: center;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror p) {
  margin: 0 0 var(--mx-platform-paragraph-gap, 16px);
  text-align: justify;
  line-height: inherit;
}

.editor-stage--wechat.editor-stage--wechat-indent :deep(.crepe-host .milkdown .ProseMirror p) {
  text-indent: 2em;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror blockquote) {
  margin: 20px 0;
  padding: 14px 17px;
  border-left: 4px solid var(--mx-platform-accent);
  border-color: var(--mx-platform-border);
  background: var(--mx-platform-surface);
  border-radius: 8px;
  font-family: var(--mx-platform-quote-font, var(--crepe-font-default));
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror :is(ul, ol)) {
  margin: 0 0 var(--mx-platform-paragraph-gap, 16px);
  padding-left: 22px;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-table-block table) {
  font-size: var(--mx-platform-table-size, 13.5px);
  border-top: 2px solid var(--mx-platform-heading);
  border-bottom: 1px solid var(--mx-platform-border);
}

.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-table-block th) {
  background: var(--mx-platform-surface);
  color: var(--mx-platform-heading);
  border-color: var(--mx-platform-border);
  font-family: var(--mx-platform-heading-font, var(--crepe-font-default));
}

.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-table-block td) {
  border-color: var(--mx-platform-border);
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror a) {
  color: var(--mx-platform-link);
  border-bottom: 1px solid var(--mx-platform-border);
  text-decoration: none;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .ProseMirror code) {
  border-color: var(--mx-platform-border);
  background: var(--mx-platform-inline-bg);
  color: var(--mx-platform-accent-strong);
  font-size: calc(var(--mx-platform-code-size, 13px) - 0.5px);
}

.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-code-block) {
  border-radius: 9px;
  border: 1px solid var(--mx-platform-code-border);
  background: var(--mx-platform-code-bg);
  overflow: hidden;
}

.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-code-block .tools) {
  margin: -8px -4px 8px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--mx-platform-code-bar-border);
  background: var(--mx-platform-code-bar-bg);
}

.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-code-block .tools .language-button),
.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-code-block .tools .tools-button-group button) {
  color: var(--mx-platform-code-bar-text);
  border-color: var(--mx-platform-code-bar-border);
  background: hsl(var(--background) / 0.16);
}

.editor-stage--wechat :deep(.crepe-host .milkdown .milkdown-code-block .cm-content) {
  color: var(--mx-platform-code-text);
  font-size: var(--mx-platform-code-size, 13px);
  line-height: var(--mx-platform-code-line-height, 1.65);
  white-space: var(--mx-platform-code-wrap, pre-wrap);
  word-break: var(--mx-platform-code-word-break, break-word);
  overflow-wrap: var(--mx-platform-code-word-break, break-word);
}

.editor-stage--wechat.editor-stage--wechat-code-scroll
  :deep(.crepe-host .milkdown .milkdown-code-block .cm-scroller) {
  overflow-x: auto;
}

.editor-stage--wechat.editor-stage--wechat-code-lines
  :deep(.crepe-host .milkdown .milkdown-code-block .cm-content) {
  counter-reset: moxie-wechat-line;
}

.editor-stage--wechat.editor-stage--wechat-code-lines
  :deep(.crepe-host .milkdown .milkdown-code-block .cm-line) {
  position: relative;
  padding-left: 2.8em;
}

.editor-stage--wechat.editor-stage--wechat-code-lines
  :deep(.crepe-host .milkdown .milkdown-code-block .cm-line)::before {
  counter-increment: moxie-wechat-line;
  content: counter(moxie-wechat-line);
  position: absolute;
  left: 0;
  width: 2.2em;
  text-align: right;
  color: hsl(var(--foreground) / 0.42);
  user-select: none;
}

.editor-stage--wechat.editor-stage--wechat-mac-code
  :deep(.crepe-host .milkdown .milkdown-code-block .tools) {
  position: relative;
  padding-left: 56px;
}

.editor-stage--wechat.editor-stage--wechat-mac-code
  :deep(.crepe-host .milkdown .milkdown-code-block .tools)::before {
  content: '';
  position: absolute;
  left: 14px;
  top: 50%;
  width: 30px;
  height: 10px;
  transform: translateY(-50%);
  border-radius: 999px;
  background:
    radial-gradient(circle at 5px 5px, var(--mx-platform-dot-red) 4px, transparent 4.5px),
    radial-gradient(circle at 15px 5px, var(--mx-platform-dot-yellow) 4px, transparent 4.5px),
    radial-gradient(circle at 25px 5px, var(--mx-platform-dot-green) 4px, transparent 4.5px);
}

@media (max-width: 860px) {
  .editor-stage--platform {
    padding-inline: 8px;
  }

  .editor-stage--platform :deep(.crepe-host .milkdown .ProseMirror) {
    border-radius: 10px;
    padding-inline: 18px;
  }
}
</style>
