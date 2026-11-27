<script setup>
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { DropdownMenuSubTrigger } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: {
    type: String,
    default: ''
  }
})

const classes = computed(() =>
  [
    'focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg:not([class*=\'text-\'])]:text-muted-foreground flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
    props.class
  ]
    .filter(Boolean)
    .join(' ')
)
</script>

<template>
  <DropdownMenuSubTrigger data-slot="dropdown-menu-sub-trigger" :class="classes" v-bind="$attrs">
    <slot />
    <ChevronRight class="ml-auto size-4" />
  </DropdownMenuSubTrigger>
</template>
