<script setup>
import { DropdownMenuTrigger } from 'reka-ui'

defineProps({
  asChild: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <DropdownMenuTrigger :as-child="asChild" v-bind="$attrs">
    <slot />
  </DropdownMenuTrigger>
</template>
