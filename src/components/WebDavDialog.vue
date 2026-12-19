<script setup>
import { computed, ref, watch } from 'vue'
import { Loader2, RefreshCw, Wifi } from 'lucide-vue-next'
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
import { toast } from '../lib/toast.js'

/**
 * WebDAV 同步设置。
 *
 * - 测试连接使用当前草稿，不落盘；
 * - 立即同步走父组件，因为它先要把本地文档库落盘，所以只读「已保存」配置；
 * - 保存时才写入 localStorage，并校验 URL 协议。
 */
const props = defineProps({
  open: { type: Boolean, default: false },
  syncing: { type: Boolean, default: false }
})

const emit = defineEmits(['update:open', 'sync-now'])

const form = ref(loadWebDavSettings())
const testing = ref(false)
const lastSync = ref(loadLastSync())

const canTest = computed(() => Boolean(form.value.url.trim() && form.value.username.trim()))

watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.value = loadWebDavSettings()
    lastSync.value = loadLastSync()
    testing.value = false
  }
)

function setOpen(value) {
  emit('update:open', value)
}

function update(patch) {
  form.value = { ...form.value, ...patch }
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
</script>

<template>
  <UiDialog
    :open="open"
    title="WebDAV 同步"
    description="将文档库同步到 WebDAV 服务器（坚果云、Nextcloud、群晖等）。凭证仅保存在本浏览器中（明文 localStorage），不会上传到其他地方。"
    width-class="max-w-md sm:max-w-lg"
    @update:open="setOpen"
  >
    <div class="space-y-4 py-2">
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

      <div
        class="flex items-center justify-between rounded-md border border-border px-3 py-2.5"
      >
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
  </UiDialog>
</template>
