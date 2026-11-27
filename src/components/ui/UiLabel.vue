<script setup>
import { computed, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()

const classes = computed(() =>
  [
    'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
    attrs.class
  ]
    .filter(Boolean)
    .join(' ')
)

const labelAttrs = computed(() => {
  const { class: _class, ...rest } = attrs
  return rest
})
</script>

<template>
  <label data-slot="label" :class="classes" v-bind="labelAttrs">
    <slot />
  </label>
</template>
