<script setup>
import { computed } from 'vue'
import { Check, Copy, Eye, Monitor, RotateCcw, Smartphone } from 'lucide-vue-next'
import UiSheet from './ui/UiSheet.vue'
import UiButton from './ui/UiButton.vue'
import UiInput from './ui/UiInput.vue'
import UiLabel from './ui/UiLabel.vue'
import UiSelect from './ui/UiSelect.vue'
import UiSlider from './ui/UiSlider.vue'
import UiSwitch from './ui/UiSwitch.vue'
import {
  COLOR_FIELDS,
  DEFAULT_TOUTIAO_CODE_STYLE,
  DEFAULT_TOUTIAO_PARAGRAPH_STYLE,
  DEFAULT_TYPO,
  DEFAULT_WECHAT_FEATURES,
  DEFAULT_WECHAT_TYPO,
  FONT_STACKS,
  THEME_PRESETS,
  hasCustomColors,
  hasCustomTypo,
  resolveThemeColors
} from '../lib/theme.js'
import {
  DEFAULT_TOUTIAO_EXPORT_STYLE_ID,
  DEFAULT_WECHAT_CODE_THEME_ID,
  DEFAULT_WECHAT_EXPORT_STYLE_ID,
  TOUTIAO_CODE_THEME_OPTIONS,
  TOUTIAO_EXPORT_STYLE_OPTIONS,
  WECHAT_EXPORT_CODE_THEME_OPTIONS,
  WECHAT_EXPORT_STYLE_OPTIONS
} from '../lib/markdown.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  theme: { type: Object, required: true },
  dark: { type: Boolean, default: false },
  copiedPlatform: { type: String, default: '' },
  styleType: {
    type: String,
    default: 'normal',
    validator: (value) => ['normal', 'toutiao', 'wechat'].includes(value)
  }
})

const emit = defineEmits([
  'update:open',
  'update:theme',
  'update:styleType',
  'update:style-type',
  'change',
  'copy-platform',
  'preview-platform'
])

const mode = computed(() => (props.dark ? 'dark' : 'light'))
const modeName = computed(() => (props.dark ? '深色' : '浅色'))
const colors = computed(() => resolveThemeColors(props.theme, props.dark))
const showColorReset = computed(() => hasCustomColors(props.theme, props.dark))
const showTypoReset = computed(() => hasCustomTypo(props.theme))
const description = computed(() => {
  if (props.styleType === 'wechat') {
    return '实时定制微信公众号样式，左侧文章无遮罩即时预览并自动保存。'
  }
  if (props.styleType === 'toutiao') {
    return '实时定制今日头条文章样式，左侧文章无遮罩即时预览并自动保存。'
  }
  return `正在定制${modeName.value}模式，调整即时生效并自动保存。`
})

const fontOptions = FONT_STACKS.map((font) => ({ value: font.id, label: font.name }))

const toutiaoParagraphFontSizeOptions = [13, 14, 15, 16, 17, 18]
const toutiaoParagraphFontOptions = [
  { value: 'sans', label: '无衬线' },
  { value: 'serif', label: '衬线' },
  { value: 'kai', label: '楷体' },
  { value: 'mono', label: '等宽' }
]
const toutiaoParagraphWeightOptions = [
  { value: 'light', label: '柔和' },
  { value: 'normal', label: '标准' },
  { value: 'bold', label: '偏粗' }
]
const toutiaoParagraphScaleOptions = [
  { value: 'small', label: '紧凑' },
  { value: 'normal', label: '标准' },
  { value: 'large', label: '舒展' },
  { value: 'xlarge', label: '宽松' }
]
const toutiaoCodeFontSizeOptions = [12, 13, 14, 15, 16]

const wechatFeatureOptions = [
  { key: 'headingNumbering', label: 'H2 自动编号', description: '为二级标题添加 01 / 02 徽章' },
  { key: 'headingCenter', label: '标题居中排版', description: '适合杂志专栏与仪式感长文' },
  { key: 'linkAsFootnote', label: '外链转文末脚注', description: '适配微信生态外链限制' },
  { key: 'macCodeBlock', label: 'Mac 代码窗口', description: '显示红黄绿圆点与语言栏' },
  { key: 'codeLineNumbers', label: '代码块显示行号', description: '长代码片段更易定位阅读' },
  { key: 'codeHorizontalScroll', label: '代码横向滚动', description: '避免长代码强制换行错位' }
]

const wechatFontFamilyOptions = [
  { value: 'default', label: '模板默认' },
  { value: 'sans', label: '系统黑体' },
  { value: 'serif', label: '衬线宋体' },
  { value: 'kai', label: '楷体' },
  { value: 'mono', label: '等宽字体' }
]

const wechatFollowFontFamilyOptions = [
  { value: 'follow', label: '跟随正文' },
  { value: 'sans', label: '系统黑体' },
  { value: 'serif', label: '衬线宋体' },
  { value: 'kai', label: '楷体' },
  { value: 'mono', label: '等宽字体' }
]

const wechatThemeColorPalette = [
  { value: '#d93829', label: '朱砂' },
  { value: '#ea580c', label: '暖橙' },
  { value: '#059669', label: '松绿' },
  { value: '#2563eb', label: '科技蓝' },
  { value: '#0f766e', label: '青黛' },
  { value: '#7c3aed', label: '暮紫' },
  { value: '#db2777', label: '山茶' },
  { value: '#b45309', label: '琥珀' }
]

const styleTypeOptions = [
  { value: 'normal', label: '普通纸墨' },
  { value: 'wechat', label: '微信公众号' },
  { value: 'toutiao', label: '今日头条' }
]

const activeStyleType = computed({
  get: () => props.styleType,
  set: (value) => {
    emit('update:styleType', value)
    emit('update:style-type', value)
  }
})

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

const wechatTypoSliders = computed(() => {
  const typo = props.theme.exportStyle.wechatTypography
  return [
    { key: 'bodyFontSize', label: '正文字号', value: typo.bodyFontSize, min: 13, max: 20, step: 0.5, display: `${typo.bodyFontSize}px` },
    { key: 'lineHeight', label: '正文行距', value: typo.lineHeight, min: 1.5, max: 2.2, step: 0.05, display: Number(typo.lineHeight).toFixed(2) },
    { key: 'paragraphSpacing', label: '段落间距', value: typo.paragraphSpacing, min: 6, max: 32, step: 1, display: `${typo.paragraphSpacing}px` },
    { key: 'letterSpacing', label: '字间距', value: typo.letterSpacing, min: 0, max: 1.6, step: 0.1, display: `${Number(typo.letterSpacing).toFixed(1)}px` },
    { key: 'sidePadding', label: '两侧留白', value: typo.sidePadding, min: 0, max: 32, step: 2, display: `${typo.sidePadding}px` },
    { key: 'tableFontSize', label: '表格字号', value: typo.tableFontSize, min: 12, max: 18, step: 0.5, display: `${typo.tableFontSize}px` },
    { key: 'codeFontSize', label: '代码字号', value: typo.codeFontSize, min: 11, max: 17, step: 0.5, display: `${typo.codeFontSize}px` },
    { key: 'codeLineHeight', label: '代码行距', value: typo.codeLineHeight, min: 1.3, max: 2.2, step: 0.05, display: Number(typo.codeLineHeight).toFixed(2) }
  ]
})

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

function patchExportStyle(next) {
  patchTheme({
    exportStyle: {
      ...props.theme.exportStyle,
      ...next
    }
  })
}

function updateExportStyle(key, value) {
  patchExportStyle({ [key]: value })
}

function updateExportNested(group, key, value) {
  patchExportStyle({
    [group]: {
      ...props.theme.exportStyle[group],
      [key]: value
    }
  })
}

function resetTypo() {
  patchTheme({ typo: { ...DEFAULT_TYPO } })
}

function resetWechatStyle() {
  patchExportStyle({
    wechatStyleId: DEFAULT_WECHAT_EXPORT_STYLE_ID,
    wechatCodeThemeId: DEFAULT_WECHAT_CODE_THEME_ID,
    wechatFeatures: { ...DEFAULT_WECHAT_FEATURES },
    wechatTypography: { ...DEFAULT_WECHAT_TYPO }
  })
}

function resetToutiaoStyle() {
  patchExportStyle({
    toutiaoStyleId: DEFAULT_TOUTIAO_EXPORT_STYLE_ID,
    toutiaoParagraph: { ...DEFAULT_TOUTIAO_PARAGRAPH_STYLE },
    toutiaoCode: { ...DEFAULT_TOUTIAO_CODE_STYLE }
  })
}

function optionButtonClass(active) {
  return active
    ? 'rounded-md border border-foreground bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-xs transition-colors'
    : 'rounded-md border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-muted-foreground hover:text-foreground'
}
</script>

<template>
  <UiSheet
    :open="open"
    :modal="false"
    :show-overlay="false"
    side="right"
    width-class="w-[416px] max-w-[92vw]"
    title="主题编辑器"
    :description="description"
    @update:open="setOpen"
  >
    <div class="flex min-h-0 flex-1 flex-col">
      <!-- 顶部固定：样式类型切换 -->
      <div class="shrink-0 border-b border-border/70 bg-background/95 px-5 py-3">
        <div class="grid grid-cols-3 gap-1.5 rounded-lg border border-border bg-muted/50 p-1">
          <button
            v-for="item in styleTypeOptions"
            :key="item.value"
            type="button"
            :aria-pressed="activeStyleType === item.value"
            :class="[
              'rounded-md px-2 py-1.5 text-xs font-medium transition-all duration-150',
              activeStyleType === item.value
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            ]"
            @click="activeStyleType = item.value"
          >
            {{ item.label }}
          </button>
        </div>

        <!-- 平台模式快捷画布控制（桌面/手机 + 夜间模拟） -->
        <div v-if="activeStyleType !== 'normal'" class="mt-2.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1 rounded-md border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              :aria-pressed="theme.exportStyle.stageViewport !== 'mobile'"
              :class="[
                'flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors',
                theme.exportStyle.stageViewport !== 'mobile'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              ]"
              @click="updateExportStyle('stageViewport', 'desktop')"
            >
              <Monitor :size="12" />
              桌面
            </button>
            <button
              type="button"
              :aria-pressed="theme.exportStyle.stageViewport === 'mobile'"
              :class="[
                'flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors',
                theme.exportStyle.stageViewport === 'mobile'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              ]"
              @click="updateExportStyle('stageViewport', 'mobile')"
            >
              <Smartphone :size="12" />
              手机 390px
            </button>
          </div>

          <label
            v-if="dark"
            class="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"
          >
            <span>模拟夜间纸面</span>
            <UiSwitch
              :checked="theme.exportStyle.platformDarkPaper"
              aria-label="模拟平台夜间阅读纸面"
              @update:checked="updateExportStyle('platformDarkPaper', $event)"
            />
          </label>
        </div>
      </div>

      <!-- 主滚动区域 -->
      <div class="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        <!-- ================= 普通样式 ================= -->
        <template v-if="activeStyleType === 'normal'">
          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <UiLabel class="text-sm font-semibold">纸墨预设</UiLabel>
            <div class="grid grid-cols-2 gap-2.5">
              <button
                v-for="preset in THEME_PRESETS"
                :key="preset.id"
                type="button"
                :title="preset.description"
                :aria-pressed="preset.id === theme.presetId"
                :class="[
                  'flex flex-col gap-2 rounded-lg border p-3 text-left transition-all duration-150',
                  preset.id === theme.presetId
                    ? 'border-foreground bg-background shadow-sm ring-1 ring-foreground/15'
                    : 'border-border bg-background/70 hover:border-muted-foreground hover:bg-background'
                ]"
                @click="selectPreset(preset.id)"
              >
                <div
                  class="flex h-10 w-full flex-col justify-center gap-1 rounded-md border px-2.5"
                  :style="{
                    backgroundColor: preset[mode].background,
                    borderColor: preset[mode].line
                  }"
                >
                  <span
                    class="h-1.5 w-10 rounded-full"
                    :style="{ backgroundColor: preset[mode].accent }"
                  />
                  <span
                    class="h-1 w-16 rounded-full opacity-45"
                    :style="{ backgroundColor: preset[mode].foreground }"
                  />
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold text-foreground">{{ preset.name }}</span>
                  <Check v-if="preset.id === theme.presetId" :size="13" class="text-foreground" />
                </div>
              </button>
            </div>
          </section>

          <section class="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-card/60 p-4">
            <div class="flex items-center justify-between">
              <UiLabel class="text-sm font-semibold">颜色（{{ modeName }}模式）</UiLabel>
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
              class="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/80 px-3 py-1.5"
            >
              <span class="text-xs font-medium text-muted-foreground">{{ field.label }}</span>
              <div class="flex items-center gap-2">
                <code class="text-[11px] text-muted-foreground">{{ colors[field.key] }}</code>
                <input
                  type="color"
                  class="h-7 w-9 cursor-pointer rounded border border-border bg-transparent p-0.5"
                  :value="colors[field.key]"
                  :aria-label="`${field.label}颜色`"
                  @input="setColor(field.key, $event.target.value)"
                />
              </div>
            </div>
          </section>

          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <UiLabel class="text-sm font-semibold">字体</UiLabel>
            <div class="grid grid-cols-2 gap-3">
              <div class="flex flex-col gap-1.5">
                <span class="text-xs font-medium text-muted-foreground">标题字体</span>
                <UiSelect
                  class="w-full"
                  aria-label="标题字体"
                  :model-value="theme.typo.titleFont"
                  :options="fontOptions"
                  @update:model-value="updateTypo('titleFont', $event)"
                />
              </div>
              <div class="flex flex-col gap-1.5">
                <span class="text-xs font-medium text-muted-foreground">正文字体</span>
                <UiSelect
                  class="w-full"
                  aria-label="正文字体"
                  :model-value="theme.typo.bodyFont"
                  :options="fontOptions"
                  @update:model-value="updateTypo('bodyFont', $event)"
                />
              </div>
            </div>
          </section>

          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <div class="flex items-center justify-between">
              <UiLabel class="text-sm font-semibold">排版尺寸</UiLabel>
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
              class="flex flex-col gap-2 rounded-lg border border-border/60 bg-background/80 px-3 py-2.5"
            >
              <div class="flex items-center justify-between">
                <span class="text-xs font-medium text-muted-foreground">{{ slider.label }}</span>
                <span class="text-xs tabular-nums text-foreground">{{ slider.display }}</span>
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
        </template>

        <!-- ================= 微信公众号样式 ================= -->
        <template v-if="activeStyleType === 'wechat'">
          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <div class="flex items-center justify-between">
              <UiLabel class="text-sm font-semibold">精选排版风格（8 套）</UiLabel>
              <UiButton
                variant="ghost"
                size="sm"
                class="h-7 px-2 text-xs"
                aria-label="恢复微信默认样式"
                @click="resetWechatStyle"
              >
                <RotateCcw class="mr-1 h-3 w-3" />
                恢复默认
              </UiButton>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="preset in WECHAT_EXPORT_STYLE_OPTIONS"
                :key="preset.id"
                type="button"
                :aria-pressed="theme.exportStyle.wechatStyleId === preset.id"
                :class="[
                  'group flex flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-all duration-150',
                  theme.exportStyle.wechatStyleId === preset.id
                    ? 'border-foreground bg-background shadow-sm ring-1 ring-foreground/15'
                    : 'border-border bg-background/70 hover:border-muted-foreground hover:bg-background'
                ]"
                @click="updateExportStyle('wechatStyleId', preset.id)"
              >
                <!-- 迷你文章卡片缩略图 -->
                <div
                  class="flex h-11 w-full flex-col justify-between rounded-md border p-2"
                  :style="{ backgroundColor: preset.swatches[1], borderColor: preset.swatches[0] }"
                >
                  <div class="flex items-center gap-1.5">
                    <span
                      v-if="preset.headingVariant === 'pill'"
                      class="inline-block h-2.5 w-4 rounded-full"
                      :style="{ backgroundColor: preset.swatches[2] }"
                    />
                    <span
                      v-else-if="preset.headingVariant === 'ribbon'"
                      class="inline-block h-3 w-1 rounded-full"
                      :style="{ backgroundColor: preset.swatches[2] }"
                    />
                    <span
                      v-else-if="preset.headingVariant === 'editorial'"
                      class="inline-block h-2.5 w-3.5 rounded-[2px] border"
                      :style="{ borderColor: preset.swatches[2] }"
                    />
                    <span
                      class="h-1.5 w-14 rounded-full"
                      :style="{ backgroundColor: preset.swatches[3] }"
                    />
                  </div>
                  <div class="space-y-1">
                    <span
                      class="block h-1 w-full rounded-full opacity-20"
                      :style="{ backgroundColor: preset.swatches[3] }"
                    />
                    <span
                      class="block h-1 w-2/3 rounded-full opacity-35"
                      :style="{ backgroundColor: preset.swatches[2] }"
                    />
                  </div>
                </div>
                <div class="flex items-center justify-between gap-1">
                  <span class="truncate text-xs font-semibold text-foreground">{{ preset.label }}</span>
                  <Check v-if="theme.exportStyle.wechatStyleId === preset.id" :size="13" class="shrink-0 text-foreground" />
                </div>
                <span class="line-clamp-1 text-[11px] text-muted-foreground">{{ preset.tagline }}</span>
              </button>
            </div>
          </section>

          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <UiLabel class="text-sm font-semibold">自定义主题强调色</UiLabel>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="item in wechatThemeColorPalette"
                :key="item.value"
                type="button"
                :title="item.label"
                :class="[
                  'flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-transform hover:-translate-y-0.5',
                  theme.exportStyle.wechatTypography.themeColor === item.value
                    ? 'border-foreground ring-1 ring-foreground/25'
                    : 'border-border bg-background text-foreground'
                ]"
                @click="updateExportNested('wechatTypography', 'themeColor', item.value)"
              >
                <span class="h-3 w-3 rounded-full" :style="{ backgroundColor: item.value }" />
                <span>{{ item.label }}</span>
              </button>
            </div>
            <div class="flex items-center gap-2">
              <input
                type="color"
                class="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-border bg-transparent p-0.5"
                :value="theme.exportStyle.wechatTypography.themeColor || '#d93829'"
                aria-label="自定义微信主题色取色器"
                @input="updateExportNested('wechatTypography', 'themeColor', $event.target.value)"
              />
              <UiInput
                class="flex-1"
                aria-label="微信主题色"
                :model-value="theme.exportStyle.wechatTypography.themeColor"
                placeholder="留空跟随所选风格"
                @update:model-value="updateExportNested('wechatTypography', 'themeColor', $event)"
              />
              <button
                type="button"
                class="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                @click="updateExportNested('wechatTypography', 'themeColor', '')"
              >
                跟随模板
              </button>
            </div>
          </section>

          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <UiLabel class="text-sm font-semibold">代码块配色主题</UiLabel>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="codeItem in WECHAT_EXPORT_CODE_THEME_OPTIONS"
                :key="codeItem.id"
                type="button"
                :aria-pressed="theme.exportStyle.wechatCodeThemeId === codeItem.id"
                :class="[
                  'flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-all',
                  theme.exportStyle.wechatCodeThemeId === codeItem.id
                    ? 'border-foreground bg-background shadow-xs ring-1 ring-foreground/15'
                    : 'border-border bg-background/70 hover:border-muted-foreground'
                ]"
                @click="updateExportStyle('wechatCodeThemeId', codeItem.id)"
              >
                <div class="flex min-w-0 items-center gap-2">
                  <span
                    class="flex h-6 w-8 shrink-0 items-center justify-center gap-0.5 rounded border border-black/15"
                    :style="{ backgroundColor: codeItem.panelBg }"
                  >
                    <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: codeItem.accent }" />
                    <span class="h-1 w-3 rounded-full opacity-70" :style="{ backgroundColor: codeItem.isDark ? '#e4e4e7' : '#24292f' }" />
                  </span>
                  <span class="truncate text-xs font-medium text-foreground">{{ codeItem.label }}</span>
                </div>
                <Check v-if="theme.exportStyle.wechatCodeThemeId === codeItem.id" :size="12" class="shrink-0" />
              </button>
            </div>
          </section>

          <section class="flex flex-col gap-2 rounded-xl border border-border/80 bg-card/60 p-4">
            <UiLabel class="text-sm font-semibold">功能增强开关</UiLabel>
            <div
              v-for="item in wechatFeatureOptions"
              :key="item.key"
              class="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/80 px-3 py-2"
            >
              <div class="min-w-0">
                <div class="text-xs font-medium text-foreground">{{ item.label }}</div>
                <div class="text-[11px] text-muted-foreground">{{ item.description }}</div>
              </div>
              <UiSwitch
                :checked="theme.exportStyle.wechatFeatures[item.key]"
                :aria-label="`微信${item.label}`"
                @update:checked="updateExportNested('wechatFeatures', item.key, $event)"
              />
            </div>
          </section>

          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <UiLabel class="text-sm font-semibold">字体与精细排版</UiLabel>
            <div class="grid grid-cols-2 gap-2.5">
              <div class="space-y-1">
                <span class="text-xs text-muted-foreground">正文字体</span>
                <UiSelect
                  class="w-full"
                  aria-label="微信正文字体"
                  :model-value="theme.exportStyle.wechatTypography.bodyFont"
                  :options="wechatFontFamilyOptions"
                  @update:model-value="updateExportNested('wechatTypography', 'bodyFont', $event)"
                />
              </div>
              <div class="space-y-1">
                <span class="text-xs text-muted-foreground">标题字体</span>
                <UiSelect
                  class="w-full"
                  aria-label="微信标题字体"
                  :model-value="theme.exportStyle.wechatTypography.headingFont"
                  :options="wechatFollowFontFamilyOptions"
                  @update:model-value="updateExportNested('wechatTypography', 'headingFont', $event)"
                />
              </div>
              <div class="space-y-1">
                <span class="text-xs text-muted-foreground">引言字体</span>
                <UiSelect
                  class="w-full"
                  aria-label="微信引言字体"
                  :model-value="theme.exportStyle.wechatTypography.quoteFont"
                  :options="wechatFollowFontFamilyOptions"
                  @update:model-value="updateExportNested('wechatTypography', 'quoteFont', $event)"
                />
              </div>
              <div class="flex items-center justify-between rounded-md border border-border/60 bg-background/80 px-2.5 py-2">
                <span class="text-xs text-muted-foreground">首行缩进 2em</span>
                <UiSwitch
                  :checked="theme.exportStyle.wechatTypography.paragraphIndent"
                  aria-label="微信正文段落首行缩进"
                  @update:checked="updateExportNested('wechatTypography', 'paragraphIndent', $event)"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div
                v-for="slider in wechatTypoSliders"
                :key="slider.key"
                class="flex flex-col gap-2 rounded-lg border border-border/60 bg-background/80 px-2.5 py-2"
              >
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-medium text-muted-foreground">{{ slider.label }}</span>
                  <span class="text-[11px] font-medium tabular-nums text-foreground">{{ slider.display }}</span>
                </div>
                <UiSlider
                  :model-value="[slider.value]"
                  :min="slider.min"
                  :max="slider.max"
                  :step="slider.step"
                  :aria-label="`微信${slider.label}`"
                  @update:model-value="updateExportNested('wechatTypography', slider.key, $event[0])"
                />
              </div>
            </div>
          </section>
        </template>

        <!-- ================= 今日头条样式 ================= -->
        <template v-if="activeStyleType === 'toutiao'">
          <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <div class="flex items-center justify-between">
              <UiLabel class="text-sm font-semibold">今日头条风格预设（8 套）</UiLabel>
              <UiButton
                variant="ghost"
                size="sm"
                class="h-7 px-2 text-xs"
                aria-label="恢复头条默认样式"
                @click="resetToutiaoStyle"
              >
                <RotateCcw class="mr-1 h-3 w-3" />
                恢复默认
              </UiButton>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="preset in TOUTIAO_EXPORT_STYLE_OPTIONS"
                :key="preset.id"
                type="button"
                :aria-pressed="theme.exportStyle.toutiaoStyleId === preset.id"
                :class="[
                  'flex flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-all duration-150',
                  theme.exportStyle.toutiaoStyleId === preset.id
                    ? 'border-foreground bg-background shadow-sm ring-1 ring-foreground/15'
                    : 'border-border bg-background/70 hover:border-muted-foreground hover:bg-background'
                ]"
                @click="updateExportStyle('toutiaoStyleId', preset.id)"
              >
                <div
                  class="flex h-11 w-full items-center gap-2 rounded-md border p-2"
                  :style="{ backgroundColor: preset.swatches[0], borderColor: preset.swatches[0] }"
                >
                  <div
                    class="flex h-full w-full flex-col justify-center gap-1 rounded px-2 shadow-xs"
                    :style="{ backgroundColor: preset.swatches[1] }"
                  >
                    <div class="flex items-center gap-1.5">
                      <span
                        class="h-3 w-1 rounded-full"
                        :style="{ backgroundColor: preset.swatches[2] }"
                      />
                      <span
                        class="h-1.5 w-14 rounded-full"
                        :style="{ backgroundColor: preset.swatches[3] }"
                      />
                    </div>
                    <span
                      class="h-1 w-full rounded-full opacity-20"
                      :style="{ backgroundColor: preset.swatches[3] }"
                    />
                  </div>
                </div>
                <div class="flex items-center justify-between gap-1">
                  <span class="truncate text-xs font-semibold text-foreground">{{ preset.label }}</span>
                  <Check v-if="theme.exportStyle.toutiaoStyleId === preset.id" :size="13" class="shrink-0 text-foreground" />
                </div>
                <span class="line-clamp-1 text-[11px] text-muted-foreground">{{ preset.tagline }}</span>
              </button>
            </div>
          </section>

          <section class="space-y-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-sm font-semibold text-foreground">段落排版（跟随主题）</div>
                <div class="text-[11px] text-muted-foreground">关闭后可自由调整字号、字体与间距</div>
              </div>
              <UiSwitch
                :checked="theme.exportStyle.toutiaoParagraph.followTheme"
                aria-label="头条段落跟随主题"
                @update:checked="updateExportNested('toutiaoParagraph', 'followTheme', $event)"
              />
            </div>

            <div v-if="!theme.exportStyle.toutiaoParagraph.followTheme" class="space-y-3 border-t border-border/60 pt-3">
              <div class="space-y-1.5">
                <span class="text-xs font-medium text-muted-foreground">字体大小</span>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="fontSize in toutiaoParagraphFontSizeOptions"
                    :key="fontSize"
                    type="button"
                    :class="optionButtonClass(theme.exportStyle.toutiaoParagraph.fontSize === fontSize)"
                    @click="updateExportNested('toutiaoParagraph', 'fontSize', fontSize)"
                  >
                    {{ fontSize }}px
                  </button>
                </div>
              </div>

              <div class="space-y-1.5">
                <span class="text-xs font-medium text-muted-foreground">字体家族</span>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="item in toutiaoParagraphFontOptions"
                    :key="item.value"
                    type="button"
                    :class="optionButtonClass(theme.exportStyle.toutiaoParagraph.fontFamily === item.value)"
                    @click="updateExportNested('toutiaoParagraph', 'fontFamily', item.value)"
                  >
                    {{ item.label }}
                  </button>
                </div>
              </div>

              <div class="space-y-1.5">
                <span class="text-xs font-medium text-muted-foreground">字重</span>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="item in toutiaoParagraphWeightOptions"
                    :key="item.value"
                    type="button"
                    :class="optionButtonClass(theme.exportStyle.toutiaoParagraph.fontWeight === item.value)"
                    @click="updateExportNested('toutiaoParagraph', 'fontWeight', item.value)"
                  >
                    {{ item.label }}
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-1 gap-2.5">
                <div class="space-y-1.5">
                  <span class="text-xs font-medium text-muted-foreground">字间距</span>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="item in toutiaoParagraphScaleOptions"
                      :key="`letter-${item.value}`"
                      type="button"
                      :class="optionButtonClass(theme.exportStyle.toutiaoParagraph.letterSpacing === item.value)"
                      @click="updateExportNested('toutiaoParagraph', 'letterSpacing', item.value)"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                </div>

                <div class="space-y-1.5">
                  <span class="text-xs font-medium text-muted-foreground">行间距</span>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="item in toutiaoParagraphScaleOptions"
                      :key="`line-${item.value}`"
                      type="button"
                      :class="optionButtonClass(theme.exportStyle.toutiaoParagraph.lineHeight === item.value)"
                      @click="updateExportNested('toutiaoParagraph', 'lineHeight', item.value)"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                </div>

                <div class="space-y-1.5">
                  <span class="text-xs font-medium text-muted-foreground">段落间距</span>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="item in toutiaoParagraphScaleOptions"
                      :key="`paragraph-${item.value}`"
                      type="button"
                      :class="optionButtonClass(theme.exportStyle.toutiaoParagraph.paragraphSpacing === item.value)"
                      @click="updateExportNested('toutiaoParagraph', 'paragraphSpacing', item.value)"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="space-y-3 rounded-xl border border-border/80 bg-card/60 p-4">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-sm font-semibold text-foreground">代码块设置（跟随主题）</div>
                <div class="text-[11px] text-muted-foreground">关闭后可开启 Mac 窗口并切换高亮皮肤</div>
              </div>
              <UiSwitch
                :checked="theme.exportStyle.toutiaoCode.followTheme"
                aria-label="头条代码块跟随主题"
                @update:checked="updateExportNested('toutiaoCode', 'followTheme', $event)"
              />
            </div>

            <div v-if="!theme.exportStyle.toutiaoCode.followTheme" class="space-y-3 border-t border-border/60 pt-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-medium text-muted-foreground">Mac 窗口风格</span>
                <div class="flex gap-1.5">
                  <button
                    type="button"
                    :class="optionButtonClass(theme.exportStyle.toutiaoCode.macStyle)"
                    @click="updateExportNested('toutiaoCode', 'macStyle', true)"
                  >
                    开启
                  </button>
                  <button
                    type="button"
                    :class="optionButtonClass(!theme.exportStyle.toutiaoCode.macStyle)"
                    @click="updateExportNested('toutiaoCode', 'macStyle', false)"
                  >
                    关闭
                  </button>
                </div>
              </div>

              <div class="space-y-1.5">
                <span class="text-xs font-medium text-muted-foreground">代码字号</span>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="fontSize in toutiaoCodeFontSizeOptions"
                    :key="`code-${fontSize}`"
                    type="button"
                    :class="optionButtonClass(theme.exportStyle.toutiaoCode.fontSize === fontSize)"
                    @click="updateExportNested('toutiaoCode', 'fontSize', fontSize)"
                  >
                    {{ fontSize }}px
                  </button>
                </div>
              </div>

              <div class="space-y-1.5">
                <span class="text-xs font-medium text-muted-foreground">高亮主题</span>
                <div class="grid grid-cols-2 gap-1.5">
                  <button
                    v-for="codeItem in TOUTIAO_CODE_THEME_OPTIONS"
                    :key="codeItem.id"
                    type="button"
                    :class="[
                      'flex items-center justify-between gap-2 rounded-md border px-2 py-1.5 text-left transition-colors',
                      theme.exportStyle.toutiaoCode.highlightTheme === codeItem.id
                        ? 'border-foreground bg-background shadow-xs'
                        : 'border-border bg-background/70 hover:border-muted-foreground'
                    ]"
                    @click="updateExportNested('toutiaoCode', 'highlightTheme', codeItem.id)"
                  >
                    <div class="flex min-w-0 items-center gap-1.5">
                      <span
                        class="flex h-5 w-6 shrink-0 items-center justify-center rounded border border-black/15"
                        :style="{ backgroundColor: codeItem.panelBg }"
                      >
                        <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: codeItem.accent }" />
                      </span>
                      <span class="truncate text-[11px] font-medium text-foreground">{{ codeItem.label }}</span>
                    </div>
                    <Check v-if="theme.exportStyle.toutiaoCode.highlightTheme === codeItem.id" :size="11" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </template>
      </div>

      <!-- 底部固定发布操作栏（微信 / 头条） -->
      <div
        v-if="activeStyleType !== 'normal'"
        class="flex shrink-0 items-center gap-2 border-t border-border/80 bg-background/95 px-5 py-3"
      >
        <UiButton
          variant="outline"
          size="sm"
          class="flex-1"
          @click="emit('preview-platform', activeStyleType)"
        >
          <Eye class="h-3.5 w-3.5" />
          导出预览
        </UiButton>
        <UiButton
          size="sm"
          class="flex-1"
          @click="emit('copy-platform', activeStyleType)"
        >
          <Check v-if="copiedPlatform === activeStyleType" class="h-3.5 w-3.5" />
          <Copy v-else class="h-3.5 w-3.5" />
          {{
            copiedPlatform === activeStyleType
              ? '已复制富文本'
              : activeStyleType === 'wechat'
                ? '复制微信富文本'
                : '复制头条富文本'
          }}
        </UiButton>
      </div>
    </div>
  </UiSheet>
</template>
