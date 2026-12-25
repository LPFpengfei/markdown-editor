<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Check,
  Cloud,
  CodeXml,
  Command,
  Copy,
  FilePlusCorner,
  FileText,
  FolderOpen,
  Minimize2,
  Moon,
  Palette,
  PanelLeft,
  Save,
  Settings2,
  SlidersHorizontal,
  Sun
} from 'lucide-vue-next'
import Sidebar from './components/Sidebar.vue'
import CrepeEditor from './components/CrepeEditor.vue'
import StatusBar from './components/StatusBar.vue'
import PluginMenu from './components/PluginMenu.vue'
import ExportMenu from './components/ExportMenu.vue'
import ExportPreviewDialog from './components/ExportPreviewDialog.vue'
import ThemeSheet from './components/ThemeSheet.vue'
import StyleQuickBar from './components/StyleQuickBar.vue'
import ImageBedDialog from './components/ImageBedDialog.vue'
import WebDavDialog from './components/WebDavDialog.vue'
import CommandPalette from './components/CommandPalette.vue'
import ShareCardDialog from './components/ShareCardDialog.vue'
import PolishInspectorDialog from './components/PolishInspectorDialog.vue'
import HistoryDialog from './components/HistoryDialog.vue'
import TemplateDialog from './components/TemplateDialog.vue'
import FindReplaceBar from './components/FindReplaceBar.vue'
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
  buildToutiaoCopyFragment,
  buildToutiaoExportHtml,
  buildWechatCopyFragment,
  buildWechatExportHtml,
  computeStats,
  downloadBlob,
  extractOutline,
  printHtml,
  titleFromMarkdown
} from './lib/markdown.js'
import {
  buildLiveStagePresentation,
  resolveActiveStyleAccent,
  resolveToutiaoStylePreset,
  resolveWechatLayoutPreset
} from './lib/platformStyles.js'
import { copyRichHtmlToClipboard } from './lib/clipboard.js'
import { clearDocumentSnapshots, maybeAutoSnapshot } from './lib/snapshots.js'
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
import {
  loadGitHubSettings,
  saveGitHubLastSync,
  syncGitHubNow
} from './lib/githubSync.js'
import { toast } from './lib/toast.js'

const COLLAPSED_KEY = 'sujian:ui:collapsed'
const DARK_KEY = 'sujian:dark'
const GOAL_KEY = 'sujian:writing-goal'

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
const commandPaletteOpen = ref(false)
const shareCardOpen = ref(false)
const inspectorOpen = ref(false)
const inspectorInitialTab = ref('inspect')
const historyOpen = ref(false)
const templateOpen = ref(false)
const findOpen = ref(false)
const zenMode = ref(false)
const wordGoal = ref(Number(localStorage.getItem(GOAL_KEY) || 0) || 0)
const goalCelebrated = ref(false)
const copiedPlatform = ref('')
const copyingPlatform = ref(false)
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
let copiedResetTimer = null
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

// 当前风格从 theme.exportStyle 持久化读取，刷新页面后完整保留
const styleType = computed(() => theme.value.exportStyle?.activeStyleType || 'normal')
const stageViewport = computed(() => theme.value.exportStyle?.stageViewport || 'desktop')
const activeStyleAccent = computed(() =>
  resolveActiveStyleAccent(styleType.value, theme.value.exportStyle)
)

const activeStyleBadgeLabel = computed(() => {
  if (styleType.value === 'wechat') {
    const preset = resolveWechatLayoutPreset(theme.value.exportStyle?.wechatStyleId)
    return `微信 · ${preset.label}`
  }
  if (styleType.value === 'toutiao') {
    const preset = resolveToutiaoStylePreset(theme.value.exportStyle?.toutiaoStyleId)
    return `头条 · ${preset.label}`
  }
  return '纸墨风格'
})

const exportPreviewDevice = computed(() => theme.value.exportStyle?.previewDevice || 'web')
const exportPreviewPlatformLabel = computed(() => {
  if (exportPreviewTarget.value === 'toutiao') return '今日头条'
  if (exportPreviewTarget.value === 'wechat') return '微信公众号'
  return '平台'
})

const stagePresentation = computed(() =>
  buildLiveStagePresentation({
    styleType: styleType.value,
    exportStyle: theme.value.exportStyle || {},
    dark: dark.value
  })
)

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

watch(
  collapsedFolders,
  (value) => {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...value]))
  },
  { deep: true }
)

watch(content, (markdown) => {
  registry.emitDocChanged(markdown)
  scheduleSave(markdown)
})

watch(
  () => stats.value.words,
  (words) => {
    if (wordGoal.value > 0 && words >= wordGoal.value && !goalCelebrated.value) {
      goalCelebrated.value = true
      toast.success(`恭喜达成写作目标（${wordGoal.value} 字）`, {
        description: '继续保持这份创作心流！'
      })
    } else if (wordGoal.value > 0 && words < wordGoal.value) {
      goalCelebrated.value = false
    }
  }
)

watch(
  () => theme.value.exportStyle,
  () => {
    if (!exportPreviewOpen.value || !exportPreviewTarget.value) return
    void refreshExportPreview()
  },
  { deep: true }
)

function patchExportStyle(patch) {
  theme.value = {
    ...theme.value,
    exportStyle: {
      ...theme.value.exportStyle,
      ...patch
    }
  }
}

function setStyleType(nextType) {
  const safe = ['normal', 'toutiao', 'wechat'].includes(nextType) ? nextType : 'normal'
  patchExportStyle({ activeStyleType: safe })
}

function setStageViewport(nextViewport) {
  patchExportStyle({ stageViewport: nextViewport === 'mobile' ? 'mobile' : 'desktop' })
}

function applyWechatPreset(presetId) {
  patchExportStyle({ activeStyleType: 'wechat', wechatStyleId: presetId })
  const preset = resolveWechatLayoutPreset(presetId)
  toast(`已切换至「微信 · ${preset.label}」`)
}

function applyToutiaoPreset(presetId) {
  patchExportStyle({ activeStyleType: 'toutiao', toutiaoStyleId: presetId })
  const preset = resolveToutiaoStylePreset(presetId)
  toast(`已切换至「头条 · ${preset.label}」`)
}

function updateWordGoal(nextGoal) {
  wordGoal.value = nextGoal
  goalCelebrated.value = nextGoal > 0 && stats.value.words >= nextGoal
  localStorage.setItem(GOAL_KEY, String(nextGoal))
  if (nextGoal > 0) toast(`已设置字数目标：${nextGoal} 字`)
  else toast('已清除字数目标')
}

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
    void maybeAutoSnapshot(currentId.value, markdown)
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

function replaceMarkdownContent(nextMarkdown, notice) {
  content.value = nextMarkdown
  if (mode.value === 'write') {
    editorKey.value += 1
  }
  if (notice) toast.success(notice)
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

async function performGitHubSync() {
  if (syncInFlight) return
  const settings = loadGitHubSettings()
  if (!settings.repo.trim() || !settings.token.trim()) {
    toast.error('请先在云同步设置中填写 GitHub 仓库与 Token')
    webDavOpen.value = true
    return
  }
  syncing.value = true
  flushPendingSave()
  syncInFlight = true
  try {
    const result = await syncGitHubNow(settings)
    const summary = summarizeSync(result)
    saveGitHubLastSync({
      at: Date.now(),
      ok: result.errors.length === 0,
      summary,
      isPrivate: result.isPrivate
    })
    if (result.errors.length) {
      const suffix = result.errors.length > 1 ? ` 等 ${result.errors.length} 项` : ''
      toast.warning('GitHub 同步完成，部分项目失败', {
        description: `${result.errors[0]}${suffix}`,
        duration: 8000
      })
    } else {
      toast.success('GitHub 同步完成', { description: summary })
    }
    await reloadLibrary()
    if (result.pulled > 0) {
      sidebarOpen.value = true
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    saveGitHubLastSync({
      at: Date.now(),
      ok: false,
      summary: message,
      ...(typeof error?.isPrivate === 'boolean' ? { isPrivate: error.isPrivate } : {})
    })
    toast.error('GitHub 同步失败', { description: message, duration: 8000 })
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

function createFromTemplate(tpl) {
  newDocument(tpl.markdown || '', tpl.id === 'blank' ? undefined : undefined)
  if (tpl.recommendedStyle && tpl.recommendedStyle !== 'normal') {
    setStyleType(tpl.recommendedStyle)
  }
  toast.success(`已基于「${tpl.title}」创建新文档`)
}

function removeDocument(id) {
  const target = docs.value.find((doc) => doc.id === id)
  if (!target) return
  if (!window.confirm(`删除「${target.title}」？此操作不可撤销。`)) return
  flushPendingSave()
  void clearDocumentSnapshots(id)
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

async function copyPlatformRichText(platform) {
  if (copyingPlatform.value) return
  copyingPlatform.value = true
  try {
    const exportStyle = theme.value.exportStyle || {}
    let fragment = ''
    if (platform === 'wechat') {
      fragment = await buildWechatCopyFragment(content.value, {
        styleId: exportStyle.wechatStyleId,
        codeThemeId: exportStyle.wechatCodeThemeId,
        wechatFeatures: exportStyle.wechatFeatures,
        wechatTypography: exportStyle.wechatTypography
      })
    } else if (platform === 'toutiao') {
      fragment = await buildToutiaoCopyFragment(content.value, {
        styleId: exportStyle.toutiaoStyleId,
        toutiaoParagraph: exportStyle.toutiaoParagraph,
        toutiaoCode: exportStyle.toutiaoCode
      })
    } else {
      return
    }

    await copyRichHtmlToClipboard(fragment)
    copiedPlatform.value = platform
    clearTimeout(copiedResetTimer)
    copiedResetTimer = setTimeout(() => {
      copiedPlatform.value = ''
    }, 2400)

    const label = platform === 'wechat' ? '微信公众号' : '今日头条'
    toast.success(`已复制${label}富文本`, {
      description: `前往${label}编辑器按 Ctrl/⌘+V 即可无损粘贴排版`
    })
  } catch (error) {
    toast.error('富文本复制失败', {
      description: error instanceof Error ? error.message : '请尝试导出 HTML 文件'
    })
  } finally {
    copyingPlatform.value = false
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
  patchExportStyle({ previewDevice: device })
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

function openInspector(tab = 'inspect') {
  inspectorInitialTab.value = tab
  inspectorOpen.value = true
}

function focusFindMatch(match) {
  if (!match) return
  if (mode.value === 'source' && sourceRef.value) {
    sourceRef.value.focus()
    sourceRef.value.setSelectionRange(match.start, match.end)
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

function toggleZenMode() {
  zenMode.value = !zenMode.value
  if (zenMode.value) {
    sidebarOpen.value = false
    themeOpen.value = false
    toast('已进入禅定模式，按 Esc 或右上角按钮退出')
  }
}

function onWindowKeydown(event) {
  if (registry.dispatchShortcut(event)) return
  const modifier = event.metaKey || event.ctrlKey
  const key = event.key.toLowerCase()

  if (event.key === 'Escape' && zenMode.value && !commandPaletteOpen.value) {
    zenMode.value = false
    return
  }

  if (modifier && key === 'p') {
    event.preventDefault()
    commandPaletteOpen.value = !commandPaletteOpen.value
    return
  }

  if (modifier && event.shiftKey && key === 'f') {
    event.preventDefault()
    findOpen.value = !findOpen.value
    return
  }

  if (modifier && key === 's') {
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
  window.sujian = {
    registerPlugin: (plugin) => registry.registerPlugin(plugin)
  }
  registry.emitDocChanged(content.value)

  autoSyncTimer = setInterval(async () => {
    if (!syncInFlight) {
      const settings = loadWebDavSettings()
      if (settings.autoSync && settings.url.trim() && settings.username.trim()) {
        await performSync()
      }
    }
    if (!syncInFlight) {
      const ghSettings = loadGitHubSettings()
      if (ghSettings.autoSync && ghSettings.repo.trim() && ghSettings.token.trim()) {
        await performGitHubSync()
      }
    }
  }, WEBDAV_AUTO_SYNC_INTERVAL)
})

onBeforeUnmount(() => {
  destroyed = true
  clearTimeout(saveTimer)
  clearTimeout(copiedResetTimer)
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
    <p class="font-serif text-2xl tracking-widest text-muted-foreground">素笺</p>
  </div>
  <div v-else class="flex h-dvh bg-background text-foreground">
    <Sidebar
      :open="sidebarOpen && !zenMode"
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
      @open-templates="templateOpen = true"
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

    <div class="relative flex min-w-0 flex-1 flex-col">
      <!-- 禅定模式浮动退出按钮 -->
      <button
        v-if="zenMode"
        type="button"
        title="退出禅定模式（Esc）"
        class="fixed right-5 top-4 z-40 flex items-center gap-1.5 rounded-full border border-border bg-background/85 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-md transition-all hover:text-foreground"
        @click="zenMode = false"
      >
        <Minimize2 :size="13" />
        退出禅定
      </button>

      <header
        v-show="!zenMode"
        class="flex h-12 shrink-0 items-center gap-0 border-b border-border px-1 md:gap-1 md:px-2"
      >
        <ToolbarButton
          :label="sidebarOpen ? '收起侧栏' : '展开侧栏'"
          @click="sidebarOpen = !sidebarOpen"
        >
          <PanelLeft :size="17" />
        </ToolbarButton>
        <div class="mx-1 h-4 w-px bg-border md:mx-2" />
        <h1 class="min-w-8 flex-1 truncate px-1 text-xs font-medium md:min-w-0 md:text-sm" :title="title">
          <span class="md:hidden">素笺</span>
          <span class="hidden md:inline">{{ title }}</span>
        </h1>

        <!-- 顶栏风格速切胶囊（纸墨 / 微信 / 头条 + 桌面/手机 + 一键复制富文本） -->
        <StyleQuickBar
          class="mr-1.5"
          :style-type="styleType"
          :viewport="stageViewport"
          :accent-color="activeStyleAccent"
          :copied="copiedPlatform === styleType"
          :copying="copyingPlatform"
          @update:style-type="setStyleType"
          @update:viewport="setStageViewport"
          @copy-platform="copyPlatformRichText"
        />

        <ToolbarButton label="命令面板（Ctrl/⌘+P）" @click="commandPaletteOpen = true">
          <Command :size="16" />
        </ToolbarButton>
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
          @copy-wechat="copyPlatformRichText('wechat')"
          @copy-toutiao="copyPlatformRichText('toutiao')"
          @open-share-card="shareCardOpen = true"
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
        <ToolbarButton label="主题编辑器" :active="themeOpen" @click="themeOpen = !themeOpen">
          <Palette :size="17" />
        </ToolbarButton>
        <ToolbarButton label="云同步（GitHub 私有仓库 / WebDAV）" @click="webDavOpen = true">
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

      <FindReplaceBar
        :open="findOpen"
        :markdown="content"
        @update:open="findOpen = $event"
        @replace-content="replaceMarkdownContent($event, '已完成替换')"
        @focus-match="focusFindMatch"
      />

      <main
        class="min-h-0 flex-1 transition-[padding] duration-300 ease-out"
        :class="themeOpen && !zenMode ? 'xl:pr-[416px]' : ''"
      >
        <div
          v-if="mode === 'write'"
          class="editor-canvas h-full overflow-y-auto"
          :class="stagePresentation.canvasClass"
          :style="stagePresentation.canvasStyle"
          data-scroll-root
        >
          <div
            class="editor-stage mx-auto w-full"
            :class="stagePresentation.stageClass"
            :style="stagePresentation.stageStyle"
          >
            <!-- 单一 CrepeEditor 实例：切换 纸墨 / 微信 / 头条 时零重建、不丢光标、不跳滚动条 -->
            <div :class="styleType !== 'normal' ? 'platform-paper-shell' : ''">
              <div v-if="styleType !== 'normal'" class="platform-chrome-bar">
                <div class="flex min-w-0 items-center gap-2">
                  <span class="platform-chrome-dot" />
                  <span class="truncate font-medium">{{ activeStyleBadgeLabel }}</span>
                  <span v-if="stageViewport !== 'mobile'" class="hidden opacity-60 sm:inline">
                    · 所见即所得编辑中
                  </span>
                </div>
                <div class="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    @click="themeOpen = !themeOpen"
                  >
                    <SlidersHorizontal :size="11" />
                    调样式
                  </button>
                  <button
                    type="button"
                    :disabled="copyingPlatform"
                    class="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    :style="{ color: activeStyleAccent || undefined }"
                    @click="copyPlatformRichText(styleType)"
                  >
                    <Check v-if="copiedPlatform === styleType" :size="11" />
                    <Copy v-else :size="11" />
                    {{ copiedPlatform === styleType ? '已复制' : '复制富文本' }}
                  </button>
                </div>
              </div>
              <CrepeEditor
                :key="editorKey"
                ref="editorRef"
                :default-value="content"
                @change="content = $event"
              />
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
        v-show="!zenMode"
        :words="stats.words"
        :lines="stats.lines"
        :read-minutes="stats.readMinutes"
        :saved-at="savedAt"
        :save-failed="saveFailed"
        :source-mode="mode === 'source'"
        :style-label="activeStyleBadgeLabel"
        :style-accent="activeStyleAccent"
        :word-goal="wordGoal"
        @open-theme="themeOpen = true"
        @open-inspector="openInspector('inspect')"
        @open-history="historyOpen = true"
        @update-goal="updateWordGoal"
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
      @sync-github="performGitHubSync"
    />
    <ThemeSheet
      :open="themeOpen"
      :theme="theme"
      :dark="dark"
      :style-type="styleType"
      :copied-platform="copiedPlatform"
      @update:open="themeOpen = $event"
      @update:styleType="setStyleType"
      @update:style-type="setStyleType"
      @update:theme="theme = $event"
      @change="theme = $event"
      @copy-platform="copyPlatformRichText"
      @preview-platform="openExportPreview"
    />
    <ExportPreviewDialog
      :open="exportPreviewOpen"
      :platform-label="exportPreviewPlatformLabel"
      :html="exportPreviewHtml"
      :loading="exportPreviewLoading"
      :error="exportPreviewError"
      :device="exportPreviewDevice"
      :copied="copiedPlatform === exportPreviewTarget"
      :copying="copyingPlatform"
      @update:open="setExportPreviewOpen"
      @update:device="setExportPreviewDevice"
      @refresh="refreshExportPreview"
      @confirm-export="confirmExportPreview"
      @copy-rich="copyPlatformRichText(exportPreviewTarget)"
    />
    <CommandPalette
      :open="commandPaletteOpen"
      :docs="docs"
      :current-id="currentId"
      :outline="outline"
      :style-type="styleType"
      :viewport="stageViewport"
      :dark="dark"
      :zen-mode="zenMode"
      @update:open="commandPaletteOpen = $event"
      @select-doc="selectDoc"
      @jump-heading="jumpHeading"
      @set-style="setStyleType"
      @apply-wechat-preset="applyWechatPreset"
      @apply-toutiao-preset="applyToutiaoPreset"
      @set-viewport="setStageViewport"
      @copy-platform="copyPlatformRichText"
      @open-templates="templateOpen = true"
      @open-polish="openInspector('polish')"
      @open-inspector="openInspector('inspect')"
      @open-share-card="shareCardOpen = true"
      @open-history="historyOpen = true"
      @open-theme="themeOpen = true"
      @open-find="findOpen = true"
      @open-cloud-sync="webDavOpen = true"
      @sync-github="performGitHubSync"
      @toggle-dark="dark = !dark"
      @toggle-zen="toggleZenMode"
      @toggle-source="toggleSource"
    />
    <ShareCardDialog
      :open="shareCardOpen"
      :markdown="content"
      :title="title"
      @update:open="shareCardOpen = $event"
    />
    <PolishInspectorDialog
      :open="inspectorOpen"
      :markdown="content"
      :title="title"
      :initial-tab="inspectorInitialTab"
      @update:open="inspectorOpen = $event"
      @apply-markdown="replaceMarkdownContent($event, '已完成中文排版润色')"
      @jump-heading="jumpHeading"
    />
    <HistoryDialog
      :open="historyOpen"
      :doc-id="currentId"
      :doc-title="title"
      :current-markdown="content"
      @update:open="historyOpen = $event"
      @restore="replaceMarkdownContent($event)"
      @duplicate-as-doc="newDocument($event.markdown, $event.title)"
    />
    <TemplateDialog
      :open="templateOpen"
      @update:open="templateOpen = $event"
      @create-from-template="createFromTemplate"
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
