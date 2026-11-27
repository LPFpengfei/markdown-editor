<script setup>
import { computed } from 'vue'
import { DropdownMenuPortal, DropdownMenuContent } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  align: {
    type: String,
    default: 'start'
  },
  sideOffset: {
    type: Number,
    default: 4
  },
  class: {
    type: String,
    default: ''
  }
})

const classes = computed(() =>
  [
    'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-[var(--reka-dropdown-menu-content-available-height)] min-w-[8rem] origin-[var(--reka-dropdown-menu-content-transform-origin)] overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md',
    props.class
  ]
    .filter(Boolean)
    .join(' ')
)
</script>

<template>
  <DropdownMenuPortal>
    <DropdownMenuContent
      data-slot="dropdown-menu-content"
      :align="align"
      :side-offset="sideOffset"
      :class="classes"
      v-bind="$attrs"
    >
      <slot />
    </DropdownMenuContent>
  </DropdownMenuPortal>
</template>
