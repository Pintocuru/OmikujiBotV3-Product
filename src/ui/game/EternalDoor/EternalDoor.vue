<!-- products/src/ui/game/EternalDoor/EternalDoor.vue -->
<template>
  <EternalDoorBoard
    :characterLayers="characterLayers"
    :doorLayers="doorLayers"
    :size="settings.size"
    record
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import { EternalDoorSchema } from '@product/types/ui'
  import EternalDoorBoard from './components/EternalDoorBoard.vue'

  const appStore = useAppStore()
  const { iconSrc } = useAppCharacters()

  const settings = computed(() => EternalDoorSchema.parse(appStore.data.ui?.settings?.eternalDoor ?? {}))
  const characterLayers = computed(() => (settings.value.characterKey ? iconSrc(settings.value.characterKey) : []))
  const doorLayers = computed(() => (settings.value.doorKey ? iconSrc(settings.value.doorKey) : []))
</script>
