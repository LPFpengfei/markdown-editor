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
  side: {
    type: String,
    default: 'right'
  },
  widthClass: {
    type: String,
    default: 'w-3/4 sm:max-w-sm'
  },
  modal: {
    type: Boolean,
    default: true
  },
  showOverlay: {
    type: Boolean,
    default: true
  },
  class: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:open'])

const sideClass = {
  right:
    'data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full border-l',
  left:
    'data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full border-r',
  top: 'data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b',
  bottom:
    'data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t'
}

const contentClass = computed(() =>
  [
    'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed flex flex-col gap-0 transition ease-in-out data-[state=closed]:duration-200 data-[state=open]:duration-300',
    props.modal
      ? 'z-50 shadow-2xl'
      : 'z-30 shadow-xl md:top-12 md:bottom-8 md:h-[calc(100dvh-5rem)]',
    sideClass[props.side] ?? sideClass.right,
    props.widthClass,
    props.class
  ]
    .filter(Boolean)
    .join(' ')
)

const closeClass =
  'ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-md p-1 opacity-70 transition-opacity hover:bg-muted hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none'
</script>

<template>
  <DialogRoot :open="open" :modal="modal" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay
        v-if="showOverlay"
        data-slot="sheet-overlay"
        class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50"
      />
      <DialogContent
        data-slot="sheet-content"
        :class="contentClass"
        @interact-outside="(event) => { if (!modal) event.preventDefault() }"
      >
        <div data-slot="sheet-header" class="flex shrink-0 flex-col gap-1 border-b border-border/70 px-5 py-4">
          <DialogTitle
            data-slot="sheet-title"
            :class="title ? 'text-base text-foreground font-semibold' : 'sr-only'"
          >
            {{ title || 'Sheet' }}
          </DialogTitle>
          <DialogDescription
            v-if="description"
            data-slot="sheet-description"
            class="text-muted-foreground text-xs leading-5"
          >
            {{ description }}
          </DialogDescription>
        </div>
        <slot />
        <DialogClose data-slot="sheet-close" :class="closeClass">
          <X class="size-4" />
          <span class="sr-only">Close</span>
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
