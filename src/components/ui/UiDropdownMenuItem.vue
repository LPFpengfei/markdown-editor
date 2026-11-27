<script setup>
import { computed } from 'vue'
import { DropdownMenuItem } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  },
  variant: {
    type: String,
    default: 'default'
  },
  class: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['select'])

const classes = computed(() =>
  [
    'focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive [&:not([data-variant=destructive])_svg:not([class*=\'text-\'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
    props.class
  ]
    .filter(Boolean)
    .join(' ')
)
</script>

<template>
  <DropdownMenuItem
    data-slot="dropdown-menu-item"
    :data-variant="variant"
    :disabled="disabled"
    :class="classes"
    v-bind="$attrs"
    @select="emit('select', $event)"
  >
    <slot />
  </DropdownMenuItem>
</template>
