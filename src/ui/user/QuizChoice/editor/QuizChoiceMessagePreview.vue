<!-- products/src/ui/user/QuizChoice/editor/QuizChoiceMessagePreview.vue -->
<template>
  <HudPreview>
    <div class="w-full" :style="resolveFontFamilyStyle(omikujiData.ui.fontFamily)">
      <QuizChoiceSelector editorPreview :data="data" :settings="settings" />
    </div>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import { QuizChoiceSchema } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import QuizChoiceSelector from '../QuizChoiceSelector.vue'
  import { buildQuizChoiceData } from '../quizChoiceData'

  const props = defineProps<{ slots?: BotMessageSlotsType }>()

  const { t } = useI18n()
  const { data: omikujiData } = storeToRefs(useOmikujiStore())

  // エディターの設定(バリエーション・カラー)をプレビューに反映する。未設定なら既定値
  const settings = computed(() => QuizChoiceSchema.parse(omikujiData.value.ui.settings.quizChoice ?? {}))

  // 投稿フォームに問題文があればそれを、なければサンプルを表示する
  const data = computed(() => {
    const input = buildQuizChoiceData(props.slots)
    if (input.question) return input
    return {
      question: t('uiSettings.quizChoice.sample.question'),
      choices: [1, 2, 3, 4].map((n) => t(`uiSettings.quizChoice.sample.choice${n}`)),
      highlight: 2,
    }
  })
</script>
