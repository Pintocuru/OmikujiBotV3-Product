<!-- products/src/ui/user/QuizChoice/QuizChoice.vue -->
<!-- 配信画面: Console 共有ステートを slots より優先。Console が一度でも状態を出した後は slots に戻さない -->
<template>
  <div :style="resolveFontFamilyStyle(appStore.data.ui.fontFamily)">
    <QuizChoiceSelector :data="data" :settings="settings" :counts="counts" />
  </div>
</template>

<script setup lang="ts">
  import { computed, onScopeDispose, ref, watch } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import QuizChoiceSelector from './QuizChoiceSelector.vue'
  import { findQuizChoiceData } from './quizChoiceData'
  import { createQuizChoiceSource } from './quizChoiceSource'
  import { liveCounts } from './liveCounts'
  import { useLiveState } from '@product/ui/common/useLiveState'
  import { QuizChoiceSchema, type QuizChoiceType } from '@product/types/ui'
  import { QUIZ_CHOICE_STATE_KEY, QuizChoiceStateSchema } from '@product/types/ui'

  // 表示データは Console 共有ステート(優先)と slots。設定(component / color)は Selector へ渡す
  const appStore = useAppStore()
  const source = createQuizChoiceSource(findQuizChoiceData(appStore.botMessages))
  const data = source.data

  // 設定が無くても既定値(component: standard / color: 未設定=バリエーションの既定色)で表示される
  const settings = computed<QuizChoiceType>(() => QuizChoiceSchema.parse(appStore.data.ui?.settings?.quizChoice ?? {}))

  // 他の UI への投稿では切り替えないよう、quizChoice 宛ての最新の投稿が変わったときだけ反映する
  const latestPost = computed(() =>
    [...appStore.botMessages].reverse().find((m) => m.uiKey === 'quizChoice' && m.slots)
  )
  watch(latestPost, () => source.applySlots(findQuizChoiceData(appStore.botMessages)))

  const { value: consoleState } = useLiveState(QUIZ_CHOICE_STATE_KEY, QuizChoiceStateSchema, {
    onReset: source.reset,
  })
  watch(
    consoleState,
    (state) => {
      if (state != null) source.applyConsole(state.data)
    },
    { immediate: true }
  )

  // 人数の期限切れを判定するための現在時刻
  const now = ref(Date.now())
  const clock = setInterval(() => (now.value = Date.now()), 1000)
  onScopeDispose(() => clearInterval(clock))
  const counts = computed(() =>
    liveCounts(consoleState.value, data.value, Math.max(now.value, consoleState.value?.sentAt ?? 0))
  )
</script>
