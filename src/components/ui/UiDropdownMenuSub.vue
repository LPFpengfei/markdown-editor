<script setup>
import { DropdownMenuSub } from 'reka-ui'
</script>

<template>
  <DropdownMenuSub v-bind="$attrs">
    <slot />
  </DropdownMenuSub>
</template>
