<script setup>
import { computed } from 'vue'
import { DropdownMenuSeparator } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: {
    type: String,
    default: ''
  }
})

const classes = computed(() =>
  ['bg-border -mx-1 my-1 h-px', props.class].filter(Boolean).join(' ')
)
</script>

<template>
  <DropdownMenuSeparator data-slot="dropdown-menu-separator" :class="classes" v-bind="$attrs" />
</template>
