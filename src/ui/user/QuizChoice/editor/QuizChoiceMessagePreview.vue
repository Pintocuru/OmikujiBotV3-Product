<!-- products/src/ui/user/QuizChoice/editor/QuizChoiceMessagePreview.vue -->
<template>
  <HudPreview>
    <div class="w-full" :style="resolveFontFamilyStyle(omikujiData.ui.fontFamily)">
      <QuizChoiceSelector editorPreview :data="previewData" :settings="settings" :counts="sampleCounts" />
    </div>

    <template #hud>
      <div class="flex flex-wrap gap-1">
        <span class="self-center text-xs">{{ t('uiSettings.quizChoice.preview.choiceCount') }}</span>
        <button
          v-for="count in [2, 3, 4]"
          :key="count"
          class="btn btn-xs"
          :class="choiceCount === count ? 'btn-primary' : 'btn-neutral'"
          type="button"
          @click="setChoiceCount(count)"
        >
          {{ count }}
        </button>
        <button class="btn btn-xs btn-neutral" type="button" @click="toggleHighlight">
          <component :is="previewData.highlight === 2 ? EyeOff : Eye" class="size-4" />
          {{
            t(
              previewData.highlight === 2
                ? 'uiSettings.quizChoice.preview.highlightOff'
                : 'uiSettings.quizChoice.preview.highlightOn'
            )
          }}
        </button>
        <button class="btn btn-xs btn-neutral" type="button" @click="randomizeQuestion">
          <Shuffle class="size-4" />
          {{ t('uiSettings.quizChoice.preview.randomize') }}
        </button>
      </div>
    </template>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { Eye, EyeOff, Shuffle } from '@lucide/vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import { QuizChoiceSchema } from '@product/types/ui'
  import type { QuizChoiceData } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import QuizChoiceSelector from '../QuizChoiceSelector.vue'
  import { buildQuizChoiceData } from '../quizChoiceData'

  const props = defineProps<{ slots?: BotMessageSlotsType }>()

  const { t } = useI18n()
  /** 見た目の確認用。3 桁も含める */
  const sampleCounts = [12, 128, 0, 5]
  const { data: omikujiData } = storeToRefs(useOmikujiStore())

  // エディターの設定(バリエーション・カラー)をプレビューに反映する。未設定なら既定値
  const settings = computed(() => QuizChoiceSchema.parse(omikujiData.value.ui.settings.quizChoice ?? {}))

  // 投稿フォームに問題文があればそれを、なければサンプルを表示する
  const data = computed<QuizChoiceData>(() => {
    const input = buildQuizChoiceData(props.slots)
    if (input.question) return input
    return {
      question: t('uiSettings.quizChoice.sample.question'),
      choices: [1, 2, 3, 4].map((n) => t(`uiSettings.quizChoice.sample.choice${n}`)),
      highlight: null,
    }
  })

  // 動作確認用の操作結果。投稿内容が更新された場合は投稿内容に戻す
  const previewData = ref<QuizChoiceData>(data.value)
  const choiceCount = ref(4)
  const sourceChoices = ref<string[]>(data.value.choices)

  watch(data, (value) => {
    sourceChoices.value = value.choices
    choiceCount.value = 4
    previewData.value = value
  })

  const setChoiceCount = (count: number) => {
    choiceCount.value = count
    previewData.value = {
      ...previewData.value,
      choices: sourceChoices.value.slice(0, count),
      highlight: previewData.value.highlight === 2 && count >= 2 ? 2 : null,
    }
  }

  const toggleHighlight = () => {
    previewData.value = {
      ...previewData.value,
      highlight: previewData.value.highlight === 2 ? null : 2,
    }
  }

  // QuizChoice に正解の概念はない。B は動作確認用のハイライト対象として固定する
  const sampleQuestionIds = [1, 2, 3, 4, 5, 6]

  const randomizeQuestion = () => {
    const id = sampleQuestionIds[Math.floor(Math.random() * sampleQuestionIds.length)]
    const key = `uiSettings.quizChoice.preview.questions.q${id}`
    const question = {
      question: t(`${key}.question`),
      choices: [1, 2, 3, 4].map((n) => t(`${key}.choice${n}`)),
    }
    sourceChoices.value = question.choices
    previewData.value = {
      ...question,
      choices: question.choices.slice(0, choiceCount.value),
      highlight: 2,
    }
  }
</script>
