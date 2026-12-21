<!-- products/src/layout/common/GreedyChocolate.vue -->
<template>
  <!-- 画像 -->
  <CharacterStage />
  <!-- フキダシ -->
  <CommentBubble />
  <!-- ゲームランキング(スイカ等のランキング表示。右上に固定) -->
  <div class="fixed top-4 right-4 w-80">
    <GameRanking />
  </div>
  <!-- おみくじパネル -->
  <div class="h-screen w-full flex items-center justify-center">
    <KujibikiPanel />
  </div>
</template>

<script setup lang="ts">
  import CharacterStage from '@/ui/bot/CharacterStage/CharacterStage.vue'
  import CommentBubble from '@/ui/bot/CommentBubble/CommentBubble.vue'
  import KujibikiPanel from '@/ui/bot/KujibikiPanel/KujibikiPanel.vue'
  import GameRanking from '@/ui/game/GameRanking/GameRanking.vue'
</script>
