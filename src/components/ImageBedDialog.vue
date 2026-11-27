<script setup>
import { computed, ref, watch } from 'vue'
import { Loader2, UploadCloud } from 'lucide-vue-next'
import UiDialog from './ui/UiDialog.vue'
import UiLabel from './ui/UiLabel.vue'
import UiInput from './ui/UiInput.vue'
import UiSelect from './ui/UiSelect.vue'
import UiButton from './ui/UiButton.vue'
import {
  QINIU_REGIONS,
  loadImageBedSettings,
  saveImageBedSettings,
  testUpload
} from '../lib/imagebed.js'
import { toast } from '../lib/toast.js'

/**
 * 图床设置。
 *
 * loadImageBedSettings() 在没有保存记录时返回默认对象的同一引用，
 * 必须深拷贝后再绑定到表单，否则未点「保存」也会污染默认配置。
 */
const props = defineProps({
  open: { type: Boolean, default: false }
})

const emit = defineEmits(['update:open'])

const TYPE_OPTIONS = [
  { value: 'embed', label: '内嵌到文档（默认，文件自包含）' },
  { value: 'smms', label: 'SM.MS 图床' },
  { value: 'qiniu', label: '七牛云 Kodo' }
]

const QINIU_HELP = QINIU_REGIONS.map(
  ([endpoint, region]) => `${region} ${endpoint.replace('https://', '')}`
).join('，')

const form = ref(cloneSettings())
const testing = ref(false)

const canTest = computed(() => form.value.type !== 'embed')

function cloneSettings() {
  const settings = loadImageBedSettings()
  return {
    type: settings.type,
    smms: { ...settings.smms },
    qiniu: { ...settings.qiniu }
  }
}

watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.value = cloneSettings()
    testing.value = false
  }
)

function setOpen(value) {
  emit('update:open', value)
}

function updateSmms(patch) {
  form.value = { ...form.value, smms: { ...form.value.smms, ...patch } }
}

function updateQiniu(patch) {
  form.value = { ...form.value, qiniu: { ...form.value.qiniu, ...patch } }
}

function save() {
  saveImageBedSettings(form.value)
  toast.success('图床设置已保存')
  setOpen(false)
}

async function handleTest() {
  testing.value = true
  try {
    const url = await testUpload(form.value)
    toast.success('测试上传成功', { description: url, duration: 8000 })
  } catch (error) {
    toast.error('测试上传失败', {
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
    title="图床设置"
    description="选择粘贴图片的处理方式。凭证仅保存在本浏览器中（明文 localStorage），不会上传到其他服务器。"
    width-class="max-w-md sm:max-w-lg"
    @update:open="setOpen"
  >
    <div class="flex flex-col gap-4 py-2">
      <div class="flex flex-col gap-2">
        <UiLabel for="bed-type">图片存储方式</UiLabel>
        <UiSelect
          id="bed-type"
          v-model="form.type"
          :options="TYPE_OPTIONS"
          aria-label="图片存储方式"
          class="w-full"
        />
      </div>

      <template v-if="form.type === 'smms'">
        <div class="flex flex-col gap-2">
          <UiLabel for="smms-endpoint">API 地址</UiLabel>
          <UiInput
            id="smms-endpoint"
            :model-value="form.smms.endpoint"
            placeholder="https://smms.app/api/v2/upload"
            autocomplete="off"
            @update:model-value="updateSmms({ endpoint: $event })"
          />
        </div>
        <div class="flex flex-col gap-2">
          <UiLabel for="smms-token">API Token</UiLabel>
          <UiInput
            id="smms-token"
            :model-value="form.smms.token"
            type="password"
            placeholder="在 sm.ms 用户中心生成"
            autocomplete="off"
            @update:model-value="updateSmms({ token: $event })"
          />
        </div>
      </template>

      <template v-if="form.type === 'qiniu'">
        <div class="flex flex-col gap-2">
          <UiLabel for="qiniu-endpoint">上传域名</UiLabel>
          <UiInput
            id="qiniu-endpoint"
            :model-value="form.qiniu.endpoint"
            autocomplete="off"
            @update:model-value="updateQiniu({ endpoint: $event })"
          />
          <p class="text-xs text-muted-foreground">按存储区域选择：{{ QINIU_HELP }}</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-2">
            <UiLabel for="qiniu-ak">AccessKey</UiLabel>
            <UiInput
              id="qiniu-ak"
              :model-value="form.qiniu.accessKey"
              type="password"
              autocomplete="off"
              @update:model-value="updateQiniu({ accessKey: $event })"
            />
          </div>
          <div class="flex flex-col gap-2">
            <UiLabel for="qiniu-sk">SecretKey</UiLabel>
            <UiInput
              id="qiniu-sk"
              :model-value="form.qiniu.secretKey"
              type="password"
              autocomplete="off"
              @update:model-value="updateQiniu({ secretKey: $event })"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-2">
            <UiLabel for="qiniu-bucket">Bucket</UiLabel>
            <UiInput
              id="qiniu-bucket"
              :model-value="form.qiniu.bucket"
              autocomplete="off"
              @update:model-value="updateQiniu({ bucket: $event })"
            />
          </div>
          <div class="flex flex-col gap-2">
            <UiLabel for="qiniu-prefix">key 前缀</UiLabel>
            <UiInput
              id="qiniu-prefix"
              :model-value="form.qiniu.prefix"
              placeholder="moxie/"
              autocomplete="off"
              @update:model-value="updateQiniu({ prefix: $event })"
            />
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <UiLabel for="qiniu-domain">CDN 域名</UiLabel>
          <UiInput
            id="qiniu-domain"
            :model-value="form.qiniu.domain"
            placeholder="https://cdn.example.com"
            autocomplete="off"
            @update:model-value="updateQiniu({ domain: $event })"
          />
        </div>
      </template>

      <p
        v-if="form.type === 'embed'"
        class="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground"
      >
        图片压缩后以 data URI 写入 Markdown。无需任何配置，文档拷贝到哪里图片就在哪里；代价是文件体积变大。
      </p>
    </div>

    <div class="flex items-center justify-between gap-2">
      <UiButton variant="outline" :disabled="testing || !canTest" @click="handleTest">
        <Loader2 v-if="testing" class="mr-2 size-4 animate-spin" />
        <UploadCloud v-else class="mr-2 size-4" />
        测试上传
      </UiButton>
      <div class="flex gap-2">
        <UiButton variant="ghost" @click="setOpen(false)">取消</UiButton>
        <UiButton @click="save">保存</UiButton>
      </div>
    </div>
  </UiDialog>
</template>
