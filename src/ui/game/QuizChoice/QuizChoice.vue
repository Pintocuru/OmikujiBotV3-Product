<!-- products/src/ui/game/QuizChoice/QuizChoice.vue -->
<!-- 配信画面: 最新の投稿の slots か、Console の共有ステートのうち、後から届いた方を表示する -->
<template>
  <div :style="resolveFontFamilyStyle(appStore.data.ui.fontFamily)">
    <QuizChoiceBoard :data="data" />
  </div>
</template>

<script setup lang="ts">
  import { computed, shallowRef, watch } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import QuizChoiceBoard from './QuizChoiceBoard.vue'
  import { findQuizChoiceData } from './quizChoiceData'
  import { useLiveState } from '@product/ui/common/useLiveState'
  import { QUIZ_CHOICE_STATE_KEY, QuizChoiceStateSchema } from '@product/types/ui'

  // この UI は設定を持たないため、ui.settings の有無を条件にする useFilteredSlotMessages は使わない
  const appStore = useAppStore()
  const data = shallowRef(findQuizChoiceData(appStore.botMessages))

  // 他の UI への投稿では切り替えないよう、quizChoice 宛ての最新の投稿が変わったときだけ反映する
  const latestPost = computed(() =>
    [...appStore.botMessages].reverse().find((m) => m.uiKey === 'quizChoice' && m.slots)
  )
  watch(latestPost, () => (data.value = findQuizChoiceData(appStore.botMessages)))

  const { value: consoleState } = useLiveState(QUIZ_CHOICE_STATE_KEY, QuizChoiceStateSchema)
  watch(consoleState, (state) => {
    if (state) data.value = state.data
  })
</script>
