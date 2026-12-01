<!-- products/src/layout/common/GreedyChocolate/GreedyChocolate.vue -->
<template>
  <!-- 画像 -->
  <CharacterStage />
  <!-- おみくじパネル -->
  <div class="h-screen w-full flex items-center justify-center">
    <KujibikiPanel />
  </div>
  <!-- フキダシ -->
  <CommentBubble />
</template>

<script setup lang="ts">
  import CharacterStage from '@/ui/bot/CharacterStage/CharacterStage.vue'
  import CommentBubble from '@/ui/bot/CommentBubble/CommentBubble.vue'
  import KujibikiPanel from '@/ui/bot/KujibikiPanel/KujibikiPanel.vue'
</script>
