<!-- products/src/ui/user/QuizChoice/editor/QuizChoiceMessagePreview.vue -->
<template>
  <HudPreview>
    <div class="w-full" :style="resolveFontFamilyStyle(omikujiData.ui.fontFamily)">
      <QuizChoiceSelector editorPreview :data="previewData" :settings="settings" />
    </div>

    <template #hud>
      <div class="flex flex-wrap gap-1">
        <span class="self-center text-xs">選択肢数</span>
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
          ハイライト {{ previewData.highlight === 2 ? 'OFF' : 'ON' }}
        </button>
        <button class="btn btn-xs btn-neutral" type="button" @click="randomizeQuestion">
          <Shuffle class="size-4" />
          問題をランダム変更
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
  const sampleQuestions: Omit<QuizChoiceData, 'highlight'>[] = [
    {
      question: '配信中に食べるなら、どれが好き？',
      choices: ['おにぎり', 'ポテトチップス', 'グミ', 'チョコレート'],
    },
    {
      question: '一番好きな配信スタイルは？',
      choices: ['ゲーム配信', '雑談配信', '歌枠', '企画配信'],
    },
    {
      question: '休日に過ごすなら？',
      choices: ['外へ出かける', '家でのんびりする', '旅行に行く', '趣味に没頭する'],
    },
    {
      question: '好きな飲み物は？',
      choices: ['コーヒー', '炭酸飲料', 'お茶', '水'],
    },
    {
      question: '好きな季節は？',
      choices: ['春', '夏', '秋', '冬'],
    },
    {
      question: '配信のお供にするなら？',
      choices: ['お気に入りの飲み物', 'お菓子', '軽食', '特に用意しない'],
    },
  ]

  const randomizeQuestion = () => {
    const question = sampleQuestions[Math.floor(Math.random() * sampleQuestions.length)]
    sourceChoices.value = question.choices
    previewData.value = {
      ...question,
      choices: question.choices.slice(0, choiceCount.value),
      highlight: 2,
    }
  }
</script>
