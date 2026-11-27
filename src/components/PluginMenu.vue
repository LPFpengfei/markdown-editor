<script setup>
import { Puzzle } from 'lucide-vue-next'
import UiDropdownMenu from './ui/UiDropdownMenu.vue'
import UiDropdownMenuTrigger from './ui/UiDropdownMenuTrigger.vue'
import UiDropdownMenuContent from './ui/UiDropdownMenuContent.vue'
import UiDropdownMenuLabel from './ui/UiDropdownMenuLabel.vue'
import UiDropdownMenuSeparator from './ui/UiDropdownMenuSeparator.vue'
import UiDropdownMenuItem from './ui/UiDropdownMenuItem.vue'
import UiSwitch from './ui/UiSwitch.vue'

defineProps({
  plugins: {
    type: Array,
    default: () => []
  },
  commands: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['toggle', 'run'])
</script>

<template>
  <UiDropdownMenu>
    <UiDropdownMenuTrigger as-child>
      <button
        type="button"
        title="插件与命令"
        aria-label="插件与命令"
        class="hidden h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground active:scale-95 md:flex"
      >
        <Puzzle :size="17" />
      </button>
    </UiDropdownMenuTrigger>
    <UiDropdownMenuContent align="end" class="w-72">
      <UiDropdownMenuLabel>插件</UiDropdownMenuLabel>
      <div
        v-for="plugin in plugins"
        :key="plugin.id"
        class="flex items-center justify-between gap-3 px-2 py-1.5"
      >
        <div class="min-w-0">
          <div class="text-sm">{{ plugin.name }}</div>
          <div v-if="plugin.description" class="truncate text-xs text-muted-foreground">
            {{ plugin.description }}
          </div>
        </div>
        <UiSwitch
          :checked="plugin.enabled"
          :aria-label="`启用${plugin.name}`"
          @update:checked="emit('toggle', plugin.id, $event)"
        />
      </div>

      <template v-if="commands.length > 0">
        <UiDropdownMenuSeparator />
        <UiDropdownMenuLabel>命令</UiDropdownMenuLabel>
        <UiDropdownMenuItem
          v-for="command in commands"
          :key="command.id"
          @select="emit('run', command.id)"
        >
          <span class="flex-1">{{ command.title }}</span>
          <kbd
            v-if="command.shortcut"
            class="ml-4 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground"
          >
            {{ command.shortcut }}
          </kbd>
        </UiDropdownMenuItem>
      </template>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
</template>
