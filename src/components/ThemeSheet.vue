<script setup>
import { computed } from 'vue'
import { RotateCcw } from 'lucide-vue-next'
import UiSheet from './ui/UiSheet.vue'
import UiButton from './ui/UiButton.vue'
import UiLabel from './ui/UiLabel.vue'
import UiSelect from './ui/UiSelect.vue'
import UiSlider from './ui/UiSlider.vue'
import {
  COLOR_FIELDS,
  DEFAULT_TYPO,
  FONT_STACKS,
  THEME_PRESETS,
  hasCustomColors,
  hasCustomTypo,
  resolveThemeColors
} from '../lib/theme.js'
import {
  TOUTIAO_EXPORT_STYLE_OPTIONS,
  WECHAT_EXPORT_CODE_THEME_OPTIONS,
  WECHAT_EXPORT_STYLE_OPTIONS
} from '../lib/markdown.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  theme: { type: Object, required: true },
  dark: { type: Boolean, default: false }
})

const emit = defineEmits(['update:open', 'update:theme', 'change'])

const mode = computed(() => (props.dark ? 'dark' : 'light'))
const modeName = computed(() => (props.dark ? '深色' : '浅色'))
const colors = computed(() => resolveThemeColors(props.theme, props.dark))
const showColorReset = computed(() => hasCustomColors(props.theme, props.dark))
const showTypoReset = computed(() => hasCustomTypo(props.theme))
const description = computed(
  () => `正在定制${modeName.value}模式，调整即时生效并自动保存。`
)

const fontOptions = FONT_STACKS.map((font) => ({ value: font.id, label: font.name }))
const toutiaoStyleOptions = TOUTIAO_EXPORT_STYLE_OPTIONS.map((item) => ({
  value: item.id,
  label: item.label
}))
const wechatStyleOptions = WECHAT_EXPORT_STYLE_OPTIONS.map((item) => ({
  value: item.id,
  label: item.label
}))
const wechatCodeThemeOptions = WECHAT_EXPORT_CODE_THEME_OPTIONS.map((item) => ({
  value: item.id,
  label: item.label
}))

const sliders = computed(() => [
  {
    key: 'fontSize',
    label: '字号',
    value: props.theme.typo.fontSize,
    min: 14,
    max: 20,
    step: 0.5,
    display: `${props.theme.typo.fontSize}px`
  },
  {
    key: 'lineHeight',
    label: '行距',
    value: props.theme.typo.lineHeight,
    min: 1.5,
    max: 2.1,
    step: 0.05,
    display: Number(props.theme.typo.lineHeight).toFixed(2)
  },
  {
    key: 'contentWidth',
    label: '栏宽',
    value: props.theme.typo.contentWidth,
    min: 640,
    max: 920,
    step: 10,
    display: `${props.theme.typo.contentWidth}px`
  }
])

function setOpen(value) {
  emit('update:open', value)
}

function patchTheme(next) {
  const theme = { ...props.theme, ...next }
  emit('update:theme', theme)
  emit('change', theme)
}

function selectPreset(presetId) {
  patchTheme({ presetId })
}

function setColor(key, value) {
  patchTheme({
    custom: {
      ...props.theme.custom,
      [mode.value]: { ...props.theme.custom[mode.value], [key]: value }
    }
  })
}

function resetColors() {
  patchTheme({
    custom: { ...props.theme.custom, [mode.value]: {} }
  })
}

function updateTypo(key, value) {
  patchTheme({ typo: { ...props.theme.typo, [key]: value } })
}

function updateExportStyle(key, value) {
  patchTheme({
    exportStyle: {
      ...props.theme.exportStyle,
      [key]: value
    }
  })
}

function resetTypo() {
  patchTheme({ typo: { ...DEFAULT_TYPO } })
}
</script>

<template>
  <UiSheet
    :open="open"
    side="right"
    width-class="w-80"
    class="overflow-y-auto"
    title="主题编辑器"
    :description="description"
    @update:open="setOpen"
  >
    <div class="flex flex-col gap-6 px-4 pb-8">
      <section class="flex flex-col gap-2">
        <UiLabel>普通样式</UiLabel>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="preset in THEME_PRESETS"
            :key="preset.id"
            type="button"
            :title="preset.description"
            :aria-pressed="preset.id === theme.presetId"
            :class="[
              'flex flex-col items-center gap-1.5 rounded-lg border p-2.5 transition-colors',
              preset.id === theme.presetId
                ? 'border-foreground'
                : 'border-border hover:border-muted-foreground'
            ]"
            @click="selectPreset(preset.id)"
          >
            <span class="flex gap-1">
              <span
                class="h-5 w-5 rounded-full border border-black/10"
                :style="{ background: preset[mode].background }"
              />
              <span
                class="h-5 w-5 rounded-full border border-black/10"
                :style="{ background: preset[mode].foreground }"
              />
            </span>
            <span class="text-xs">{{ preset.name }}</span>
          </button>
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <UiLabel>今日头条样式</UiLabel>
        <UiSelect
          class="w-full"
          aria-label="今日头条导出样式"
          :model-value="theme.exportStyle.toutiaoStyleId"
          :options="toutiaoStyleOptions"
          @update:model-value="updateExportStyle('toutiaoStyleId', $event)"
        />
      </section>

      <section class="flex flex-col gap-3">
        <UiLabel>微信样式</UiLabel>

        <div class="flex flex-col gap-2">
          <span class="text-sm text-muted-foreground">排版风格</span>
          <UiSelect
            class="w-full"
            aria-label="微信导出排版风格"
            :model-value="theme.exportStyle.wechatStyleId"
            :options="wechatStyleOptions"
            @update:model-value="updateExportStyle('wechatStyleId', $event)"
          />
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-sm text-muted-foreground">代码主题</span>
          <UiSelect
            class="w-full"
            aria-label="微信导出代码主题"
            :model-value="theme.exportStyle.wechatCodeThemeId"
            :options="wechatCodeThemeOptions"
            @update:model-value="updateExportStyle('wechatCodeThemeId', $event)"
          />
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <UiLabel>颜色（{{ modeName }}模式）</UiLabel>
          <UiButton
            v-if="showColorReset"
            variant="ghost"
            size="sm"
            class="h-7 px-2 text-xs"
            aria-label="重置颜色"
            @click="resetColors"
          >
            <RotateCcw class="mr-1 h-3 w-3" />
            重置颜色
          </UiButton>
        </div>

        <div
          v-for="field in COLOR_FIELDS"
          :key="field.key"
          class="flex items-center justify-between gap-3"
        >
          <span class="text-sm text-muted-foreground">{{ field.label }}</span>
          <div class="flex items-center gap-2">
            <code class="text-xs text-muted-foreground">
              {{ colors[field.key] }}
            </code>
            <input
              type="color"
              class="h-8 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
              :value="colors[field.key]"
              :aria-label="`${field.label}颜色`"
              @input="setColor(field.key, $event.target.value)"
            />
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <UiLabel>字体</UiLabel>

        <div class="flex flex-col gap-2">
          <span class="text-sm text-muted-foreground">标题</span>
          <UiSelect
            class="w-full"
            aria-label="标题字体"
            :model-value="theme.typo.titleFont"
            :options="fontOptions"
            @update:model-value="updateTypo('titleFont', $event)"
          />
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-sm text-muted-foreground">正文</span>
          <UiSelect
            class="w-full"
            aria-label="正文字体"
            :model-value="theme.typo.bodyFont"
            :options="fontOptions"
            @update:model-value="updateTypo('bodyFont', $event)"
          />
        </div>
      </section>

      <section class="flex flex-col gap-4">
        <div class="flex items-center justify-between">
          <UiLabel>排版</UiLabel>
          <UiButton
            v-if="showTypoReset"
            variant="ghost"
            size="sm"
            class="h-7 px-2 text-xs"
            aria-label="重置排版"
            @click="resetTypo"
          >
            <RotateCcw class="mr-1 h-3 w-3" />
            重置排版
          </UiButton>
        </div>

        <div
          v-for="slider in sliders"
          :key="slider.key"
          class="flex flex-col gap-2"
        >
          <div class="flex items-center justify-between">
            <span class="text-sm text-muted-foreground">{{ slider.label }}</span>
            <span class="text-xs tabular-nums text-muted-foreground">
              {{ slider.display }}
            </span>
          </div>
          <UiSlider
            :model-value="[slider.value]"
            :min="slider.min"
            :max="slider.max"
            :step="slider.step"
            :aria-label="slider.label"
            @update:model-value="updateTypo(slider.key, $event[0])"
          />
        </div>
      </section>
    </div>
  </UiSheet>
</template>
