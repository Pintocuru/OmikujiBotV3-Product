<!-- products/src/ui/game/EternalDoor/EternalDoor.vue -->
<template>
  <EternalDoorBoard
    :characterLayers="layers.characterLayers"
    :doorLayers="layers.doorLayers"
    :settings="settings"
    :fontFamily="appStore.data.ui.fontFamily"
    :commentSource="appStore.recentComments"
    record
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import { EternalDoorSchema } from '@product/types/ui'
  import EternalDoorBoard from './components/EternalDoorBoard.vue'
  import { resolveEternalDoorLayers } from './scripts/eternalDoorCharacters'

  const appStore = useAppStore()
  const appCharacters = useAppCharacters()

  const settings = computed(() => EternalDoorSchema.parse(appStore.data.ui?.settings?.eternalDoor ?? {}))
  const layers = computed(() => resolveEternalDoorLayers(settings.value.characters, appCharacters))
</script>
