<script setup>
import { computed, ref, watch } from 'vue'
import {
  AlertTriangle,
  ChevronDown,
  Cloud,
  ExternalLink,
  GitBranch,
  Loader2,
  Lock,
  RefreshCw,
  ShieldAlert,
  Wifi
} from 'lucide-vue-next'
import UiDialog from './ui/UiDialog.vue'
import UiLabel from './ui/UiLabel.vue'
import UiInput from './ui/UiInput.vue'
import UiSwitch from './ui/UiSwitch.vue'
import UiButton from './ui/UiButton.vue'
import {
  formatSyncTime,
  loadLastSync,
  loadWebDavSettings,
  saveWebDavSettings,
  testConnection
} from '../lib/webdav.js'
import {
  loadGitHubLastSync,
  loadGitHubSettings,
  parseGitHubRepo,
  saveGitHubSettings,
  testGitHubConnection
} from '../lib/githubSync.js'
import { toast } from '../lib/toast.js'

/**
 * 云同步设置弹窗（GitHub 私有仓库 / WebDAV 双方案）。
 *
 * - 纯前端浏览器直连远端服务，本站无后端服务器，不留存任何文档与 Token；
 * - GitHub 模式测试连接与同步前主动校验仓库 visibility，公开仓库默认拦截并强提示免责声明；
 * - WebDAV 模式完整保留既有字段、校验与同步契约。
 */
const SYNC_TAB_KEY = 'sujian:sync:tab'

const props = defineProps({
  open: { type: Boolean, default: false },
  syncing: { type: Boolean, default: false }
})

const emit = defineEmits(['update:open', 'sync-now', 'sync-github'])

const activeTab = ref(resolveInitialTab())

// WebDAV 状态
const form = ref(loadWebDavSettings())
const testing = ref(false)
const lastSync = ref(loadLastSync())

// GitHub 私有仓库状态
const ghForm = ref(loadGitHubSettings())
const testingGithub = ref(false)
const lastGithubSync = ref(loadGitHubLastSync())
const repoCheck = ref(null)

const canTest = computed(() => Boolean(form.value.url.trim() && form.value.username.trim()))
const canTestGithub = computed(() => Boolean(ghForm.value.repo.trim() && ghForm.value.token.trim()))
const showPublicRepoWarning = computed(
  () => repoCheck.value?.isPrivate === false || ghForm.value.allowPublicRepo
)

function resolveInitialTab() {
  const saved = localStorage.getItem(SYNC_TAB_KEY)
  if (saved === 'github' || saved === 'webdav') return saved
  const gh = loadGitHubSettings()
  const dav = loadWebDavSettings()
  if (!gh.repo.trim() && dav.url.trim()) return 'webdav'
  return 'github'
}

function switchTab(tab) {
  activeTab.value = tab
  localStorage.setItem(SYNC_TAB_KEY, tab)
}

watch(
  () => props.open,
  (open) => {
    if (!open) return
    activeTab.value = resolveInitialTab()
    form.value = loadWebDavSettings()
    lastSync.value = loadLastSync()
    testing.value = false

    ghForm.value = loadGitHubSettings()
    lastGithubSync.value = loadGitHubLastSync()
    testingGithub.value = false
    repoCheck.value = null
  }
)

// 同步结束时刷新弹窗内「上次同步」摘要；若因公开仓库被拦截，同步展开风险提示卡片
watch(
  () => props.syncing,
  (syncing, prev) => {
    if (prev && !syncing) {
      lastSync.value = loadLastSync()
      lastGithubSync.value = loadGitHubLastSync()
      if (lastGithubSync.value?.isPrivate === false) {
        repoCheck.value = { isPrivate: false }
      }
    }
  }
)

function setOpen(value) {
  emit('update:open', value)
}

function update(patch) {
  form.value = { ...form.value, ...patch }
}

function updateGithub(patch) {
  if ('repo' in patch && patch.repo !== ghForm.value.repo) {
    repoCheck.value = null
  }
  ghForm.value = { ...ghForm.value, ...patch }
}

function save() {
  if (form.value.url && !/^https?:\/\//.test(form.value.url.trim())) {
    toast.error('服务器地址需要以 http:// 或 https:// 开头')
    return
  }
  saveWebDavSettings({ ...form.value })
  toast.success('WebDAV 设置已保存')
  setOpen(false)
}

async function handleTest() {
  testing.value = true
  try {
    await testConnection({ ...form.value })
    toast.success('连接成功', { description: '服务器可访问，认证通过' })
  } catch (error) {
    toast.error('连接失败', {
      description: error instanceof Error ? error.message : String(error),
      duration: 8000
    })
  } finally {
    testing.value = false
  }
}

function normalizeAndValidateGithubDraft() {
  const trimmedRepo = ghForm.value.repo.trim()
  if (!trimmedRepo) {
    return {
      ...ghForm.value,
      repo: '',
      branch: ghForm.value.branch.trim() || 'main',
      dir: ghForm.value.dir.trim(),
      token: ghForm.value.token.trim()
    }
  }

  const parsed = parseGitHubRepo(trimmedRepo)
  if (!parsed) {
    toast.error('仓库地址格式无效', {
      description: '请输入「用户名/仓库名」（如 alice/my-notes）或完整的 GitHub 仓库链接'
    })
    return null
  }

  return {
    ...ghForm.value,
    repo: parsed.fullName,
    branch: ghForm.value.branch.trim() || 'main',
    dir: ghForm.value.dir.trim(),
    token: ghForm.value.token.trim()
  }
}

function saveGitHub() {
  const normalized = normalizeAndValidateGithubDraft()
  if (!normalized) return
  ghForm.value = normalized
  saveGitHubSettings(normalized)
  toast.success('GitHub 同步设置已保存')
  setOpen(false)
}

async function handleTestGitHub() {
  const normalized = normalizeAndValidateGithubDraft()
  if (!normalized || !normalized.repo) return
  if (!normalized.token) {
    toast.error('请先填写 GitHub Personal Access Token')
    return
  }

  testingGithub.value = true
  try {
    const info = await testGitHubConnection(normalized)
    repoCheck.value = info
    ghForm.value = {
      ...normalized,
      branch: normalized.branch || info.defaultBranch || 'main'
    }

    if (!info.canPush) {
      toast.warning('已连接仓库，但当前 Token 缺少写入权限', {
        description: '请确保为该仓库授予 Contents: Read and write 权限',
        duration: 8000
      })
      return
    }

    if (!info.isPrivate) {
      toast.warning('连接成功，但检测到该仓库为「公开仓库」', {
        description:
          '公开仓库会导致你的全部文档对外公开，本站对数据泄露不负责。强烈建议改为私有仓库（Private）。',
        duration: 9000
      })
      return
    }

    const branchHint =
      info.defaultBranch && ghForm.value.branch !== info.defaultBranch
        ? `；仓库默认分支为 ${info.defaultBranch}`
        : `；分支 ${ghForm.value.branch}`
    toast.success('私有仓库连接成功', {
      description: `${info.fullName}（私有仓库${branchHint}）`
    })
  } catch (error) {
    repoCheck.value = null
    toast.error('连接失败', {
      description: error instanceof Error ? error.message : String(error),
      duration: 8000
    })
  } finally {
    testingGithub.value = false
  }
}

function handleSyncGitHubNow() {
  const normalized = normalizeAndValidateGithubDraft()
  if (!normalized || !normalized.repo || !normalized.token) {
    toast.error('请先填写 GitHub 仓库地址与 Token')
    return
  }
  if (repoCheck.value?.isPrivate === false && !normalized.allowPublicRepo) {
    toast.error('已拦截公开仓库同步', {
      description: '强烈建议将仓库改为私有（Private）；若仍需使用公开仓库，请先勾选下方风险确认。',
      duration: 8000
    })
    return
  }

  ghForm.value = normalized
  saveGitHubSettings(normalized)
  emit('sync-github')
}
</script>

<template>
  <UiDialog
    :open="open"
    title="云同步"
    description="纯前端直连自有存储，本站无后端服务器，不保留任何文档与凭证。"
    width-class="max-w-lg sm:max-w-xl max-h-[90vh] overflow-y-auto"
    @update:open="setOpen"
  >
    <div class="space-y-4 py-1">
      <!-- 方案切换：GitHub 私有仓库 / WebDAV -->
      <div
        role="tablist"
        aria-label="选择云同步方案"
        class="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'github'"
          :class="[
            'flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150',
            activeTab === 'github'
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          ]"
          @click="switchTab('github')"
        >
          <GitBranch :size="15" />
          <span>GitHub 私有仓库</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'webdav'"
          :class="[
            'flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150',
            activeTab === 'webdav'
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          ]"
          @click="switchTab('webdav')"
        >
          <Cloud :size="15" />
          <span>WebDAV 同步</span>
        </button>
      </div>

      <!-- ===================== GitHub 私有仓库同步 ===================== -->
      <div v-if="activeTab === 'github'" class="space-y-4">
        <!-- 隐私与免责声明（固定展示，醒目清晰） -->
        <div
          class="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-xs leading-5 text-foreground"
        >
          <div class="mb-1.5 flex items-center gap-1.5 font-semibold text-destructive">
            <ShieldAlert :size="15" class="shrink-0" />
            <span>数据归属与免责声明（使用前请务必阅读）</span>
          </div>
          <ul class="list-disc space-y-1 pl-4 text-muted-foreground">
            <li>
              <strong class="font-medium text-foreground">本站不保留任何数据</strong>：素笺为纯前端静态页面，无后端服务器与数据库。你的文档与 Token 仅明文保存在当前浏览器本地（<code class="rounded bg-muted px-1 py-0.5 text-[11px]">localStorage</code> / <code class="rounded bg-muted px-1 py-0.5 text-[11px]">IndexedDB</code>），由浏览器直接与 GitHub 官方 API 通信。
            </li>
            <li>
              <strong class="font-medium text-foreground">请自行创建 GitHub 私有仓库（Private）</strong>：所有文档将以 Markdown 文件形式同步到你自己创建的仓库中，多设备填入同一仓库与 Token 即可共享数据。
            </li>
            <li>
              <strong class="font-medium text-destructive">公开仓库免责</strong>：如果你创建或填写的是<strong class="font-medium text-destructive">开放 / 公开仓库（Public）</strong>，仓库内的全部文档及历史版本将对互联网公开可见，<strong class="font-medium text-destructive">由此导致的数据泄露本站概不负责</strong>。
            </li>
          </ul>
        </div>

        <!-- 3 步快速配置指引 -->
        <details class="group rounded-md border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
          <summary
            class="flex cursor-pointer list-none items-center justify-between font-medium text-foreground select-none"
          >
            <span>首次使用？3 步完成私有仓库与最小权限 Token 配置</span>
            <ChevronDown
              :size="15"
              class="text-muted-foreground transition-transform duration-150 group-open:rotate-180"
            />
          </summary>
          <ol class="mt-2.5 list-decimal space-y-1.5 pl-4 leading-5 text-muted-foreground">
            <li>
              前往
              <a
                href="https://github.com/new"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-0.5 font-medium text-foreground underline underline-offset-2 hover:opacity-80"
              >
                github.com/new
                <ExternalLink :size="11" />
              </a>
              自行创建新仓库，可见性务必选择 <strong class="text-foreground">Private（私有）</strong>。
            </li>
            <li>
              前往
              <a
                href="https://github.com/settings/personal-access-tokens/new"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-0.5 font-medium text-foreground underline underline-offset-2 hover:opacity-80"
              >
                GitHub Fine-grained Token
                <ExternalLink :size="11" />
              </a>
              生成令牌：Repository access 选择 <strong class="text-foreground">Only select repositories</strong> 并仅勾选刚建的私有仓库；在 Permissions 中点 <strong class="text-foreground">+ Add permissions</strong>，仅添加 <strong class="text-foreground">Contents: Read and write</strong>（Metadata 会自动保持 Read-only）。
            </li>
            <li>
              在下方填入仓库名与 Token，先点击「测试连接」确认识别为<strong class="text-foreground">私有仓库</strong>，再点击「保存」或「立即同步」。
            </li>
          </ol>
        </details>

        <!-- 仓库地址与可见性状态标签 -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <UiLabel for="gh-repo">GitHub 仓库（须自行创建）</UiLabel>
            <span
              v-if="repoCheck?.isPrivate === true"
              class="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
            >
              <Lock :size="11" />
              私有仓库（Private）
            </span>
            <span
              v-else-if="repoCheck?.isPrivate === false"
              class="inline-flex items-center gap-1 rounded bg-destructive/15 px-2 py-0.5 text-[11px] font-medium text-destructive"
            >
              <AlertTriangle :size="11" />
              公开仓库（Public）· 有泄露风险
            </span>
          </div>
          <UiInput
            id="gh-repo"
            :model-value="ghForm.repo"
            placeholder="用户名/私有仓库名（例如 alice/sujian-notes）"
            autocomplete="off"
            @update:model-value="updateGithub({ repo: $event })"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <UiLabel for="gh-branch">同步分支</UiLabel>
            <UiInput
              id="gh-branch"
              :model-value="ghForm.branch"
              placeholder="main"
              autocomplete="off"
              @update:model-value="updateGithub({ branch: $event })"
            />
          </div>
          <div class="space-y-1.5">
            <UiLabel for="gh-dir">仓库内目录</UiLabel>
            <UiInput
              id="gh-dir"
              :model-value="ghForm.dir"
              placeholder="sujian"
              autocomplete="off"
              @update:model-value="updateGithub({ dir: $event })"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <UiLabel for="gh-token">Personal Access Token（仅限本机浏览器保存）</UiLabel>
          <UiInput
            id="gh-token"
            :model-value="ghForm.token"
            type="password"
            autocomplete="new-password"
            placeholder="github_pat_... 或 ghp_...（需 Contents 读写权限）"
            @update:model-value="updateGithub({ token: $event })"
          />
          <p class="text-xs text-muted-foreground">
            文件夹与文档将按真实目录和标题名 1:1 同步到该目录下（空文件夹以 .gitkeep 占位，索引为 meta.json），也支持双向同步你在 GitHub 手动创建的文件夹与 .md 文件。
          </p>
        </div>

        <!-- 检测到公开仓库时的强拦截警告与显式免责勾选 -->
        <div
          v-if="showPublicRepoWarning"
          class="rounded-md border border-destructive/50 bg-destructive/10 px-3.5 py-3 text-xs leading-5"
        >
          <div class="flex items-center gap-1.5 font-semibold text-destructive">
            <AlertTriangle :size="15" class="shrink-0" />
            <span>高风险警告：目标仓库为开放（公开）仓库！</span>
          </div>
          <p class="mt-1 text-muted-foreground">
            公开仓库中的全部文章、草稿与提交记录都会对互联网所有人可见。强烈建议立即前往 GitHub 仓库 Settings 将可见性改为 <strong class="text-foreground">Private</strong>。系统默认拦截公开仓库同步；因公开仓库造成的数据泄露本站概不负责。
          </p>
          <label class="mt-2.5 flex cursor-pointer items-start gap-2 text-foreground select-none">
            <input
              type="checkbox"
              :checked="ghForm.allowPublicRepo"
              class="mt-0.5 h-4 w-4 shrink-0 rounded border border-input accent-destructive"
              @change="updateGithub({ allowPublicRepo: $event.target.checked })"
            />
            <span>我已知晓该仓库为开放（公开）仓库，数据将完全对外公开，自愿承担全部泄露风险，本站概不负责。</span>
          </label>
        </div>

        <div class="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
          <div>
            <div class="text-sm">自动同步</div>
            <div class="text-xs text-muted-foreground">每 5 分钟同步一次到该 GitHub 仓库</div>
          </div>
          <UiSwitch
            :checked="ghForm.autoSync"
            aria-label="GitHub 自动同步"
            @update:checked="updateGithub({ autoSync: $event })"
          />
        </div>

        <div class="flex items-center gap-2">
          <UiButton
            variant="outline"
            :disabled="testingGithub || !canTestGithub"
            @click="handleTestGitHub"
          >
            <Loader2 v-if="testingGithub" :size="15" class="mr-1.5 animate-spin" />
            <Wifi v-else :size="15" class="mr-1.5" />
            测试连接
          </UiButton>
          <UiButton
            variant="outline"
            :disabled="syncing || !canTestGithub"
            aria-label="立即同步 GitHub"
            @click="handleSyncGitHubNow"
          >
            <Loader2 v-if="syncing" :size="15" class="mr-1.5 animate-spin" />
            <RefreshCw v-else :size="15" class="mr-1.5" />
            {{ syncing ? '同步中…' : '立即同步' }}
          </UiButton>
          <span class="flex-1" />
          <UiButton @click="saveGitHub">保存</UiButton>
        </div>

        <p v-if="lastGithubSync" class="text-xs text-muted-foreground">
          上次同步：{{ formatSyncTime(lastGithubSync.at) }} — {{ lastGithubSync.summary }}
        </p>
      </div>

      <!-- ===================== WebDAV 同步（完整保留原功能） ===================== -->
      <div v-else class="space-y-4">
        <p class="text-xs leading-5 text-muted-foreground">
          将文档库同步到 WebDAV 服务器（坚果云、Nextcloud、群晖等）。凭证仅保存在本浏览器中（明文 localStorage），不会上传到其他地方。
        </p>

        <div class="space-y-1.5">
          <UiLabel for="dav-url">服务器地址</UiLabel>
          <UiInput
            id="dav-url"
            :model-value="form.url"
            placeholder="https://dav.jianguoyun.com/dav/"
            @update:model-value="update({ url: $event })"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <UiLabel for="dav-user">用户名</UiLabel>
            <UiInput
              id="dav-user"
              :model-value="form.username"
              autocomplete="off"
              @update:model-value="update({ username: $event })"
            />
          </div>
          <div class="space-y-1.5">
            <UiLabel for="dav-pass">密码 / 应用授权码</UiLabel>
            <UiInput
              id="dav-pass"
              :model-value="form.password"
              type="password"
              autocomplete="new-password"
              @update:model-value="update({ password: $event })"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <UiLabel for="dav-dir">远程目录</UiLabel>
          <UiInput
            id="dav-dir"
            :model-value="form.dir"
            placeholder="/sujian"
            @update:model-value="update({ dir: $event })"
          />
          <p class="text-xs text-muted-foreground">
            文档存放于该目录下的 docs/ 子目录，索引为 meta.json。冲突时以最后修改为准；删除会双向同步。
          </p>
        </div>

        <div class="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
          <div>
            <div class="text-sm">自动同步</div>
            <div class="text-xs text-muted-foreground">每 5 分钟同步一次</div>
          </div>
          <UiSwitch
            :checked="form.autoSync"
            aria-label="自动同步"
            @update:checked="update({ autoSync: $event })"
          />
        </div>

        <p class="rounded-md bg-muted px-3 py-2 text-xs leading-5 text-muted-foreground">
          浏览器直连要求服务器允许跨域访问（CORS）。坚果云可直接使用；Nextcloud 需安装 CORS 应用；自建服务器请放行 Authorization / Depth 等请求头。
        </p>

        <div class="flex items-center gap-2">
          <UiButton variant="outline" :disabled="testing || !canTest" @click="handleTest">
            <Loader2 v-if="testing" :size="15" class="mr-1.5 animate-spin" />
            <Wifi v-else :size="15" class="mr-1.5" />
            测试连接
          </UiButton>
          <UiButton
            variant="outline"
            :disabled="syncing || !canTest"
            aria-label="立即同步"
            @click="emit('sync-now')"
          >
            <Loader2 v-if="syncing" :size="15" class="mr-1.5 animate-spin" />
            <RefreshCw v-else :size="15" class="mr-1.5" />
            {{ syncing ? '同步中…' : '立即同步' }}
          </UiButton>
          <span class="flex-1" />
          <UiButton @click="save">保存</UiButton>
        </div>

        <p v-if="lastSync" class="text-xs text-muted-foreground">
          上次同步：{{ formatSyncTime(lastSync.at) }} — {{ lastSync.summary }}
        </p>
      </div>
    </div>
  </UiDialog>
</template>
