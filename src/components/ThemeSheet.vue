<script setup>
import { computed } from 'vue'
import { RotateCcw } from 'lucide-vue-next'
import UiSheet from './ui/UiSheet.vue'
import UiButton from './ui/UiButton.vue'
import UiInput from './ui/UiInput.vue'
import UiLabel from './ui/UiLabel.vue'
import UiSelect from './ui/UiSelect.vue'
import UiSlider from './ui/UiSlider.vue'
import UiSwitch from './ui/UiSwitch.vue'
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
  TOUTIAO_CODE_THEME_OPTIONS,
  TOUTIAO_EXPORT_STYLE_OPTIONS,
  WECHAT_EXPORT_CODE_THEME_OPTIONS,
  WECHAT_EXPORT_STYLE_OPTIONS
} from '../lib/markdown.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  theme: { type: Object, required: true },
  dark: { type: Boolean, default: false },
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
  'change'
])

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
const toutiaoCodeThemeOptions = TOUTIAO_CODE_THEME_OPTIONS.map((item) => ({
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

const toutiaoParagraphFontSizeOptions = [12, 13, 14, 15, 16, 17, 18]
const toutiaoParagraphFontOptions = [
  { value: 'serif', label: '衬线' },
  { value: 'sans', label: '无衬线' },
  { value: 'mono', label: '等宽' }
]
const toutiaoParagraphWeightOptions = [
  { value: 'light', label: '较细' },
  { value: 'normal', label: '标准' },
  { value: 'bold', label: '较粗' }
]
const toutiaoParagraphScaleOptions = [
  { value: 'small', label: '小' },
  { value: 'normal', label: '标准' },
  { value: 'large', label: '较大' },
  { value: 'xlarge', label: '大' }
]
const toutiaoCodeFontSizeOptions = [12, 13, 14, 15, 16]

const wechatFeatureOptions = [
  { key: 'headingNumbering', label: '标题自动序号', description: '为多级标题补充层级编号' },
  { key: 'headingCenter', label: '标题居中', description: '让标题在卡片中居中排版' },
  { key: 'linkAsFootnote', label: '外链转文末引用', description: '将正文链接收纳到文末注释' },
  { key: 'macCodeBlock', label: '代码块 Mac 窗口', description: '代码块显示红黄绿窗口按钮' },
  { key: 'codeLineNumbers', label: '代码显示行号', description: '为代码内容增加行号辅助' },
  { key: 'codeHorizontalScroll', label: '代码横向滚动', description: '超宽代码保留水平滚动能力' }
]

const wechatFontFamilyOptions = [
  { value: 'default', label: '模板默认' },
  { value: 'sans', label: '系统黑体' },
  { value: 'serif', label: '衬线字体' },
  { value: 'mono', label: '等宽字体' }
]

const wechatFollowFontFamilyOptions = [
  { value: 'follow', label: '跟随正文' },
  { value: 'sans', label: '系统黑体' },
  { value: 'serif', label: '衬线字体' },
  { value: 'mono', label: '等宽字体' }
]

const wechatThemeColorPalette = [
  { value: '#d93829', label: '砖红' },
  { value: '#ea580c', label: '暖橙' },
  { value: '#047857', label: '松绿' },
  { value: '#2563eb', label: '科技蓝' },
  { value: '#4f46e5', label: '靛蓝' },
  { value: '#7c3aed', label: '极光紫' },
  { value: '#db2777', label: '花粉' },
  { value: '#10b981', label: '翡翠绿' }
]

const styleTypeOptions = [
  { value: 'normal', label: '普通样式' },
  { value: 'toutiao', label: '今日头条样式' },
  { value: 'wechat', label: '微信样式' }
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

function updateNumberField(group, key, value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return
  updateExportNested(group, key, numeric)
}

function resetTypo() {
  patchTheme({ typo: { ...DEFAULT_TYPO } })
}

function optionButtonClass(active) {
  return active
    ? 'rounded-md border border-foreground bg-foreground px-2.5 py-1.5 text-[13px] font-medium text-background shadow-xs'
    : 'rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] text-muted-foreground hover:border-muted-foreground hover:text-foreground'
}

function styleTypeButtonClass(active) {
  return active
    ? 'rounded-lg border border-foreground bg-foreground px-3 py-2 text-sm font-medium text-background shadow-xs'
    : 'rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-muted-foreground hover:text-foreground'
}
</script>

<template>
  <UiSheet
    :open="open"
    side="right"
    width-class="w-[448px]"
    class="overflow-y-auto"
    title="主题编辑器"
    :description="description"
    @update:open="setOpen"
  >
    <div class="flex flex-col gap-6 px-5 pb-10">
      <section class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4 shadow-[0_1px_3px_hsl(var(--foreground)/0.06)]">
        <UiLabel class="text-base font-semibold tracking-[0.2px]">样式类型</UiLabel>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="item in styleTypeOptions"
            :key="item.value"
            type="button"
            :aria-pressed="activeStyleType === item.value"
            :class="styleTypeButtonClass(activeStyleType === item.value)"
            @click="activeStyleType = item.value"
          >
            {{ item.label }}
          </button>
        </div>
      </section>

      <section
        v-if="activeStyleType === 'normal'"
        class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4 shadow-[0_1px_3px_hsl(var(--foreground)/0.06)]"
      >
        <UiLabel class="text-base font-semibold tracking-[0.2px]">普通样式</UiLabel>
        <div class="grid grid-cols-2 gap-2.5">
          <button
            v-for="preset in THEME_PRESETS"
            :key="preset.id"
            type="button"
            :title="preset.description"
            :aria-pressed="preset.id === theme.presetId"
            :class="[
              'flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-lg border p-3 transition-[border-color,background-color,transform] hover:-translate-y-0.5',
              preset.id === theme.presetId
                ? 'border-foreground bg-background shadow-[0_2px_8px_hsl(var(--foreground)/0.08)]'
                : 'border-border bg-background/80 hover:border-muted-foreground hover:bg-background'
            ]"
            @click="selectPreset(preset.id)"
          >
            <span class="flex gap-1">
              <span
                class="h-5 w-5 rounded-full border border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                :style="{ background: preset[mode].background }"
              />
              <span
                class="h-5 w-5 rounded-full border border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                :style="{ background: preset[mode].foreground }"
              />
            </span>
            <span class="text-sm font-medium">{{ preset.name }}</span>
          </button>
        </div>
      </section>

      <section
        v-if="activeStyleType === 'toutiao'"
        class="flex flex-col gap-4 rounded-xl border border-border/80 bg-card/60 p-4 shadow-[0_1px_3px_hsl(var(--foreground)/0.06)]"
      >
        <UiLabel class="text-base font-semibold tracking-[0.2px]">今日头条样式</UiLabel>
        <UiSelect
          class="w-full"
          aria-label="今日头条导出样式"
          :model-value="theme.exportStyle.toutiaoStyleId"
          :options="toutiaoStyleOptions"
          @update:model-value="updateExportStyle('toutiaoStyleId', $event)"
        />

        <div class="space-y-3 rounded-lg border border-border/70 bg-background/80 p-3.5">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium">段落设置（跟随主题）</span>
            <UiSwitch
              :checked="theme.exportStyle.toutiaoParagraph.followTheme"
              aria-label="头条段落跟随主题"
              @update:checked="updateExportNested('toutiaoParagraph', 'followTheme', $event)"
            />
          </div>

          <div v-if="!theme.exportStyle.toutiaoParagraph.followTheme" class="space-y-3">
            <div class="space-y-1.5">
              <span class="text-[13px] font-medium text-muted-foreground">字体大小</span>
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
              <span class="text-[13px] font-medium text-muted-foreground">字体</span>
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
              <span class="text-[13px] font-medium text-muted-foreground">文字粗细</span>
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

            <div class="space-y-1.5">
              <span class="text-[13px] font-medium text-muted-foreground">字间距</span>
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
              <span class="text-[13px] font-medium text-muted-foreground">行间距</span>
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
              <span class="text-[13px] font-medium text-muted-foreground">段落间距</span>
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

        <div class="space-y-3 rounded-lg border border-border/70 bg-background/80 p-3.5">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium">代码块设置（跟随主题）</span>
            <UiSwitch
              :checked="theme.exportStyle.toutiaoCode.followTheme"
              aria-label="头条代码块跟随主题"
              @update:checked="updateExportNested('toutiaoCode', 'followTheme', $event)"
            />
          </div>

          <div v-if="!theme.exportStyle.toutiaoCode.followTheme" class="space-y-3">
            <div class="space-y-1.5">
              <span class="text-[13px] font-medium text-muted-foreground">Mac 风格</span>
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
              <span class="text-[13px] font-medium text-muted-foreground">字体大小</span>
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
              <span class="text-[13px] font-medium text-muted-foreground">高亮主题</span>
              <UiSelect
                class="w-full"
                aria-label="头条代码高亮主题"
                :model-value="theme.exportStyle.toutiaoCode.highlightTheme"
                :options="toutiaoCodeThemeOptions"
                @update:model-value="updateExportNested('toutiaoCode', 'highlightTheme', $event)"
              />
            </div>
          </div>
        </div>
      </section>

      <section
        v-if="activeStyleType === 'wechat'"
        class="flex flex-col gap-4 rounded-xl border border-border/80 bg-card/60 p-4 shadow-[0_1px_3px_hsl(var(--foreground)/0.06)]"
      >
        <UiLabel class="text-base font-semibold tracking-[0.2px]">微信样式</UiLabel>

        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-1.5">
            <span class="text-sm font-medium text-muted-foreground">排版风格</span>
            <UiSelect
              class="w-full"
              aria-label="微信导出排版风格"
              :model-value="theme.exportStyle.wechatStyleId"
              :options="wechatStyleOptions"
              @update:model-value="updateExportStyle('wechatStyleId', $event)"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <span class="text-sm font-medium text-muted-foreground">代码主题</span>
            <UiSelect
              class="w-full"
              aria-label="微信导出代码主题"
              :model-value="theme.exportStyle.wechatCodeThemeId"
              :options="wechatCodeThemeOptions"
              @update:model-value="updateExportStyle('wechatCodeThemeId', $event)"
            />
          </div>
        </div>

        <div class="space-y-2.5 rounded-lg border border-border/70 bg-background/80 p-3.5">
          <span class="text-sm font-medium">功能开关</span>
          <div
            v-for="item in wechatFeatureOptions"
            :key="item.key"
            class="flex items-center justify-between rounded-md border border-border/50 bg-card px-2.5 py-2"
          >
            <div class="flex flex-col gap-0.5">
              <span class="text-sm text-foreground">{{ item.label }}</span>
              <span class="text-xs text-muted-foreground">{{ item.description }}</span>
            </div>
            <UiSwitch
              :checked="theme.exportStyle.wechatFeatures[item.key]"
              :aria-label="`微信${item.label}`"
              @update:checked="updateExportNested('wechatFeatures', item.key, $event)"
            />
          </div>
        </div>

        <div class="space-y-3 rounded-lg border border-border/70 bg-background/80 p-3.5">
          <span class="text-sm font-medium">排版细节</span>

          <div class="space-y-1.5">
            <span class="text-sm font-medium text-muted-foreground">主题色</span>
            <div class="flex items-center gap-2">
              <UiInput
                class="flex-1"
                aria-label="微信主题色"
                :model-value="theme.exportStyle.wechatTypography.themeColor"
                placeholder="#d93829（留空跟随模板）"
                @update:model-value="updateExportNested('wechatTypography', 'themeColor', $event)"
              />
              <button
                type="button"
                class="h-9 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                @click="updateExportNested('wechatTypography', 'themeColor', '')"
              >
                默认
              </button>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="item in wechatThemeColorPalette"
                :key="item.value"
                type="button"
                class="h-8 rounded-md border border-white/35 px-2.5 text-sm font-medium shadow-xs transition-transform hover:-translate-y-0.5"
                :style="{ background: item.value, color: '#fff' }"
                :title="item.label"
                @click="updateExportNested('wechatTypography', 'themeColor', item.value)"
              >
                {{ item.label }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">正文字体</span>
              <UiSelect
                class="w-full"
                aria-label="微信正文字体"
                :model-value="theme.exportStyle.wechatTypography.bodyFont"
                :options="wechatFontFamilyOptions"
                @update:model-value="updateExportNested('wechatTypography', 'bodyFont', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">标题字体</span>
              <UiSelect
                class="w-full"
                aria-label="微信标题字体"
                :model-value="theme.exportStyle.wechatTypography.headingFont"
                :options="wechatFollowFontFamilyOptions"
                @update:model-value="updateExportNested('wechatTypography', 'headingFont', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">引言字体</span>
              <UiSelect
                class="w-full"
                aria-label="微信引言字体"
                :model-value="theme.exportStyle.wechatTypography.quoteFont"
                :options="wechatFollowFontFamilyOptions"
                @update:model-value="updateExportNested('wechatTypography', 'quoteFont', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">正文段首缩进 2em</span>
              <div class="flex h-9 items-center justify-end">
                <UiSwitch
                  :checked="theme.exportStyle.wechatTypography.paragraphIndent"
                  aria-label="微信正文段落首行缩进"
                  @update:checked="updateExportNested('wechatTypography', 'paragraphIndent', $event)"
                />
              </div>
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">正文字号（px）</span>
              <UiInput
                type="number"
                step="0.5"
                min="12"
                max="22"
                :model-value="theme.exportStyle.wechatTypography.bodyFontSize"
                aria-label="微信正文字号"
                @update:model-value="updateNumberField('wechatTypography', 'bodyFontSize', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">行间距</span>
              <UiInput
                type="number"
                step="0.05"
                min="1.4"
                max="2.3"
                :model-value="theme.exportStyle.wechatTypography.lineHeight"
                aria-label="微信行间距"
                @update:model-value="updateNumberField('wechatTypography', 'lineHeight', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">段落间距（px）</span>
              <UiInput
                type="number"
                step="1"
                min="0"
                max="48"
                :model-value="theme.exportStyle.wechatTypography.paragraphSpacing"
                aria-label="微信段落间距"
                @update:model-value="updateNumberField('wechatTypography', 'paragraphSpacing', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">两侧留白（px）</span>
              <UiInput
                type="number"
                step="1"
                min="0"
                max="48"
                :model-value="theme.exportStyle.wechatTypography.sidePadding"
                aria-label="微信两侧留白"
                @update:model-value="updateNumberField('wechatTypography', 'sidePadding', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">字间距（px）</span>
              <UiInput
                type="number"
                step="0.1"
                min="0"
                max="2"
                :model-value="theme.exportStyle.wechatTypography.letterSpacing"
                aria-label="微信字间距"
                @update:model-value="updateNumberField('wechatTypography', 'letterSpacing', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">表格字号（px）</span>
              <UiInput
                type="number"
                step="0.1"
                min="12"
                max="20"
                :model-value="theme.exportStyle.wechatTypography.tableFontSize"
                aria-label="微信表格字号"
                @update:model-value="updateNumberField('wechatTypography', 'tableFontSize', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">代码字号（px）</span>
              <UiInput
                type="number"
                step="0.1"
                min="11"
                max="20"
                :model-value="theme.exportStyle.wechatTypography.codeFontSize"
                aria-label="微信代码字号"
                @update:model-value="updateNumberField('wechatTypography', 'codeFontSize', $event)"
              />
            </div>

            <div class="space-y-1.5">
              <span class="text-sm font-medium text-muted-foreground">代码行距</span>
              <UiInput
                type="number"
                step="0.05"
                min="1.2"
                max="2.4"
                :model-value="theme.exportStyle.wechatTypography.codeLineHeight"
                aria-label="微信代码行距"
                @update:model-value="updateNumberField('wechatTypography', 'codeLineHeight', $event)"
              />
            </div>
          </div>
        </div>
      </section>

      <section
        v-if="activeStyleType === 'normal'"
        class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4 shadow-[0_1px_3px_hsl(var(--foreground)/0.06)]"
      >
        <div class="flex items-center justify-between">
          <UiLabel class="text-base font-semibold tracking-[0.2px]">颜色（{{ modeName }}模式）</UiLabel>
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
          class="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/80 px-3 py-2"
        >
          <span class="text-sm font-medium text-muted-foreground">{{ field.label }}</span>
          <div class="flex items-center gap-2">
            <code class="text-xs text-muted-foreground">
              {{ colors[field.key] }}
            </code>
            <input
              type="color"
              class="h-9 w-11 cursor-pointer rounded-md border border-border bg-transparent p-0.5"
              :value="colors[field.key]"
              :aria-label="`${field.label}颜色`"
              @input="setColor(field.key, $event.target.value)"
            />
          </div>
        </div>
      </section>

      <section
        v-if="activeStyleType === 'normal'"
        class="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-4 shadow-[0_1px_3px_hsl(var(--foreground)/0.06)]"
      >
        <UiLabel class="text-base font-semibold tracking-[0.2px]">字体</UiLabel>

        <div class="flex flex-col gap-2">
          <span class="text-sm font-medium text-muted-foreground">标题</span>
          <UiSelect
            class="w-full"
            aria-label="标题字体"
            :model-value="theme.typo.titleFont"
            :options="fontOptions"
            @update:model-value="updateTypo('titleFont', $event)"
          />
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-sm font-medium text-muted-foreground">正文</span>
          <UiSelect
            class="w-full"
            aria-label="正文字体"
            :model-value="theme.typo.bodyFont"
            :options="fontOptions"
            @update:model-value="updateTypo('bodyFont', $event)"
          />
        </div>
      </section>

      <section
        v-if="activeStyleType === 'normal'"
        class="flex flex-col gap-4 rounded-xl border border-border/80 bg-card/60 p-4 shadow-[0_1px_3px_hsl(var(--foreground)/0.06)]"
      >
        <div class="flex items-center justify-between">
          <UiLabel class="text-base font-semibold tracking-[0.2px]">排版</UiLabel>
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
            <span class="text-sm font-medium text-muted-foreground">{{ slider.label }}</span>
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
