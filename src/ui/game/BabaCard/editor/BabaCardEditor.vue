<!-- products/src/ui/game/BabaCard/editor/BabaCardEditor.vue -->
<template>
  <HudPreview>
    <div class="mx-auto" :style="{ width: '960px', height: '640px' }">
      <BabaCardBoard :view="view" :ranking="ranking" />
    </div>
    <template #hudLeft>
      <div class="badge badge-xs">仮の参加者で進行しています</div>
    </template>
  </HudPreview>
</template>

<script setup lang="ts">
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import BabaCardBoard from '../components/BabaCardBoard.vue'
  import { useBabaCard } from '../composables/useBabaCard'

  const { view, ranking } = useBabaCard({ demo: true })
</script>
