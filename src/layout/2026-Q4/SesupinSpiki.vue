<!-- products/src/layout/2026-Q4/SesupinSpiki.vue -->
<template>
  <!-- 画像 -->
  <CharacterStage />
  <!-- フキダシ -->
  <CommentBubble />
  <!-- カウンター -->
  <CookieCounter class="fixed bottom-8 left-32 scale-70 origin-bottom-left" />
</template>

<script setup lang="ts">
  import CharacterStage from '@/ui/bot/CharacterStage/CharacterStage.vue'
  import CommentBubble from '@/ui/bot/CommentBubble/CommentBubble.vue'
  import CookieCounter from '@/ui/counter/CookieCounter/CookieCounter.vue'
</script>
