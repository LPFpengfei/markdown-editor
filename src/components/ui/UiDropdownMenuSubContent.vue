<script setup>
import { computed } from 'vue'
import { DropdownMenuSubContent } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: {
    type: String,
    default: ''
  }
})

const classes = computed(() =>
  [
    'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-[var(--reka-dropdown-menu-content-transform-origin)] overflow-hidden rounded-md border p-1 shadow-lg',
    props.class
  ]
    .filter(Boolean)
    .join(' ')
)
</script>

<template>
  <DropdownMenuSubContent data-slot="dropdown-menu-sub-content" :class="classes" v-bind="$attrs">
    <slot />
  </DropdownMenuSubContent>
</template>
