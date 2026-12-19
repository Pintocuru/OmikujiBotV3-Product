<!-- products/src/layout/2026-Q4/SantaHands.vue -->
<template>
  <!-- キャラクター画像 -->
  <CharacterStage />

  <!-- リスト -->
  <CampFesta v-if="isServerConnected" class="fixed inset-0" />

  <!-- 結果発表 -->
  <div class="fixed left-1/2 top-1/2 w-[60vw] max-w-xl -translate-x-1/2 -translate-y-1/2">
    <PromptCard />
  </div>
</template>

<script setup lang="ts">
  import CharacterStage from '@/ui/bot/CharacterStage/CharacterStage.vue'
  import CampFesta from '@product/ui/user/CampFesta/CampFesta.vue'
  import PromptCard from '@product/ui/bot/PromptCard/PromptCard.vue'
  import { storeToRefs } from 'pinia'
  import { useManagerStore } from '@/manager/stores/useManagerStore'

  const { isServerConnected } = storeToRefs(useManagerStore())
</script>
