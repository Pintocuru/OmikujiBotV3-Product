<!-- products/src/ui/game/BabaCard/BabaCard.vue -->
<template>
  <BabaCardBoard :view="view" :ranking="ranking" :fontFamily="appStore.data.ui.fontFamily" />
</template>

<script setup lang="ts">
  import { useAppStore } from '@/generator/stores/useAppStore'
  import BabaCardBoard from './components/BabaCardBoard.vue'
  import { useBabaCard } from './composables/useBabaCard'

  const appStore = useAppStore()
  const { view, ranking } = useBabaCard({ commentSource: appStore.recentComments })
</script>
