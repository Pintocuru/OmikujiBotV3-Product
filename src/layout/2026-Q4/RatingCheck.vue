<!-- products/src/layout/2026-Q4/RatingCheck.vue -->
<template>
  <!-- ランクごとのリスナー一覧 -->
  <CampFesta v-if="isServerConnected" class="fixed inset-0" />

  <!-- 問題文と選択肢 -->
  <div class="fixed bottom-4 left-1/2 w-[70vw] max-w-3xl -translate-x-1/2">
    <QuizChoice />
  </div>
</template>

<script setup lang="ts">
  import CampFesta from '@product/ui/user/CampFesta/CampFesta.vue'
  import QuizChoice from '@product/ui/game/QuizChoice/QuizChoice.vue'
  import { storeToRefs } from 'pinia'
  import { useManagerStore } from '@/manager/stores/useManagerStore'

  const { isServerConnected } = storeToRefs(useManagerStore())
</script>
