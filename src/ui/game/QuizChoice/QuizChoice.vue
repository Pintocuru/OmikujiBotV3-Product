<!-- products/src/ui/game/QuizChoice/QuizChoice.vue -->
<!-- 配信画面: 最新の投稿の slots を QuizChoiceBoard に渡す(次の投稿まで表示し続ける) -->
<template>
  <div :style="resolveFontFamilyStyle(appStore.data.ui.fontFamily)">
    <QuizChoiceBoard :data="data" />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import QuizChoiceBoard from './QuizChoiceBoard.vue'
  import { findQuizChoiceData } from './quizChoiceData'

  // この UI は設定を持たないため、ui.settings の有無を条件にする useFilteredSlotMessages は使わない
  const appStore = useAppStore()
  const data = computed(() => findQuizChoiceData(appStore.botMessages))
</script>
