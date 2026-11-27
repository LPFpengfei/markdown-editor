<script setup>
import { computed } from 'vue'
import { DropdownMenuLabel } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: {
    type: String,
    default: ''
  }
})

const classes = computed(() =>
  ['px-2 py-1.5 text-sm font-medium data-[inset]:pl-8', props.class].filter(Boolean).join(' ')
)
</script>

<template>
  <DropdownMenuLabel data-slot="dropdown-menu-label" :class="classes" v-bind="$attrs">
    <slot />
  </DropdownMenuLabel>
</template>
