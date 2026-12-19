<script setup>
import { computed, ref } from 'vue'
import { FilePlus2, Sparkles } from 'lucide-vue-next'
import BaseDialog from './BaseDialog.vue'
import UiButton from './ui/UiButton.vue'
import { WRITING_TEMPLATES } from '../lib/templates.js'

defineProps({
  open: { type: Boolean, default: false }
})

const emit = defineEmits(['update:open', 'create-from-template'])

const categories = ['全部', '自媒体', '技术与产品', '办公与阅读']
const activeCategory = ref('全部')

const filtered = computed(() => {
  if (activeCategory.value === '全部') return WRITING_TEMPLATES
  return WRITING_TEMPLATES.filter(
    (item) => item.category === activeCategory.value || item.category === '全部'
  )
})

function chooseTemplate(tpl) {
  emit('create-from-template', tpl)
  emit('update:open', false)
}
</script>

<template>
  <BaseDialog
    :open="open"
    width-class="max-w-[860px]"
    max-width="860px"
    title="写作模板库"
    description="挑选一套结构化模板快速起稿，自媒体模板将自动匹配最佳排版风格。"
    @update:open="emit('update:open', $event)"
  >
    <div class="flex flex-wrap items-center gap-1.5">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        :class="[
          'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
          activeCategory === cat
            ? 'border-foreground bg-foreground text-background'
            : 'border-border bg-background text-muted-foreground hover:text-foreground'
        ]"
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div class="grid max-h-[58vh] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
      <button
        v-for="tpl in filtered"
        :key="tpl.id"
        type="button"
        class="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-foreground/50 hover:shadow-md"
        @click="chooseTemplate(tpl)"
      >
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-semibold text-foreground">{{ tpl.title }}</span>
            <span class="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {{ tpl.styleLabel }}
            </span>
          </div>
          <p class="text-xs leading-5 text-muted-foreground">{{ tpl.description }}</p>
        </div>

        <div class="flex items-center justify-between border-t border-border/60 pt-2.5 text-xs">
          <span class="inline-flex items-center gap-1 text-muted-foreground">
            <Sparkles :size="12" />
            {{ tpl.category }}
          </span>
          <span class="inline-flex items-center gap-1 font-medium text-foreground opacity-75 transition-opacity group-hover:opacity-100">
            <FilePlus2 :size="13" />
            使用此模板
          </span>
        </div>
      </button>
    </div>

    <template #footer>
      <div class="ml-auto">
        <UiButton variant="ghost" @click="emit('update:open', false)">取消</UiButton>
      </div>
    </template>
  </BaseDialog>
</template>
