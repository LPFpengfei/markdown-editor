<script setup>
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import {
  DialogRoot,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose
} from 'reka-ui'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  class: {
    type: String,
    default: ''
  },
  widthClass: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:open'])

const contentClass = computed(() =>
  [
    'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 outline-none sm:max-w-lg',
    props.widthClass,
    props.class
  ]
    .filter(Boolean)
    .join(' ')
)

const closeClass =
  'ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-4'
</script>

<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay
        data-slot="dialog-overlay"
        class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50"
      />
      <DialogContent data-slot="dialog-content" :class="contentClass">
        <div data-slot="dialog-header" class="flex flex-col gap-2 text-center sm:text-left">
          <DialogTitle
            data-slot="dialog-title"
            :class="title ? 'text-lg leading-none font-semibold' : 'sr-only'"
          >
            {{ title || 'Dialog' }}
          </DialogTitle>
          <DialogDescription
            v-if="description"
            data-slot="dialog-description"
            class="text-muted-foreground text-sm"
          >
            {{ description }}
          </DialogDescription>
        </div>
        <slot />
        <div
          v-if="$slots.footer"
          class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"
        >
          <slot name="footer" />
        </div>
        <DialogClose data-slot="dialog-close" :class="closeClass">
          <X class="size-4" />
          <span class="sr-only">Close</span>
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
