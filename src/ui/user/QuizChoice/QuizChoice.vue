<!-- products/src/ui/user/QuizChoice/QuizChoice.vue -->
<!-- 配信画面: Console 共有ステートを slots より優先。Console が一度でも状態を出した後は slots に戻さない -->
<template>
  <div :style="resolveFontFamilyStyle(appStore.data.ui.fontFamily)">
    <QuizChoiceSelector :data="data" :settings="settings" />
  </div>
</template>

<script setup lang="ts">
  import { computed, shallowRef, watch } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import QuizChoiceSelector from './QuizChoiceSelector.vue'
  import { findQuizChoiceData } from './quizChoiceData'
  import { useLiveState } from '@product/ui/common/useLiveState'
  import { QuizChoiceSchema, type QuizChoiceData, type QuizChoiceType } from '@product/types/ui'
  import { QUIZ_CHOICE_STATE_KEY, QuizChoiceStateSchema } from '@product/types/ui'

  // 表示データは Console 共有ステート(優先)と slots。設定(component / color)は Selector へ渡す
  const appStore = useAppStore()
  const data = shallowRef<QuizChoiceData>(findQuizChoiceData(appStore.botMessages))

  // 設定が無くても既定値(component: standard / color: 未設定=従来色)で表示される
  const settings = computed<QuizChoiceType>(() =>
    QuizChoiceSchema.parse(appStore.data.ui?.settings?.quizChoice ?? {})
  )

  /**
   * Console が共有ステートを一度でも届けたあと (公開・非公開いずれでも) は slots より優先する。
   * 非公開 (question 空) のあと slots の過去投稿を復活させない。
   * Console 状態がまだ無いときだけ slots を使う。
   */
  const consoleControlled = shallowRef(false)

  const applySlots = () => {
    if (consoleControlled.value) return
    data.value = findQuizChoiceData(appStore.botMessages)
  }

  // 他の UI への投稿では切り替えないよう、quizChoice 宛ての最新の投稿が変わったときだけ反映する
  const latestPost = computed(() =>
    [...appStore.botMessages].reverse().find((m) => m.uiKey === 'quizChoice' && m.slots)
  )
  watch(latestPost, applySlots)

  const { value: consoleState } = useLiveState(QUIZ_CHOICE_STATE_KEY, QuizChoiceStateSchema)
  watch(
    consoleState,
    (state) => {
      if (state == null) return
      // 検証済み state を受け取った時点で Console 管理下。空 question = 明示的非公開
      consoleControlled.value = true
      data.value = state.data
    },
    { immediate: true }
  )
</script>
