<!-- products/src/console/control/ContestRank/components/QuizProblemFields.vue -->
<!-- 問題文・選択肢(最大 4 個)・備考の入力欄 -->
<template>
  <div class="flex min-w-0 flex-col gap-2">
    <textarea
      class="textarea textarea-sm w-full"
      rows="2"
      :placeholder="t('contestRank.quiz.question')"
      :aria-label="t('contestRank.quiz.question')"
      :maxlength="QUIZ_QUESTION_MAX_LENGTH"
      :value="problem.question"
      @input="update({ question: ($event.target as HTMLTextAreaElement).value })"
    />
    <div class="grid gap-2 sm:grid-cols-2">
      <label v-for="(label, index) in LABELS" :key="label" class="input input-sm w-full">
        <span class="opacity-60">{{ label }}</span>
        <input
          type="text"
          :aria-label="t('contestRank.quiz.choice', { label })"
          :maxlength="QUIZ_CHOICE_MAX_LENGTH"
          :value="problem.choices[index] ?? ''"
          @input="update({ choices: setChoice(problem.choices, index, ($event.target as HTMLInputElement).value) })"
        />
      </label>
    </div>
    <textarea
      class="textarea textarea-sm w-full"
      rows="2"
      :placeholder="t('contestRank.quiz.notePlaceholder')"
      :aria-label="t('contestRank.quiz.note')"
      :maxlength="QUIZ_NOTE_MAX_LENGTH"
      :value="problem.note ?? ''"
      @input="update({ note: ($event.target as HTMLTextAreaElement).value || undefined })"
    />
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import {
    QUIZ_CHOICE_MAX_LENGTH,
    QUIZ_NOTE_MAX_LENGTH,
    QUIZ_QUESTION_MAX_LENGTH,
    type QuizProblem,
  } from '@product/types/api'
  import { setChoice } from '../scripts/quizProblemSet'

  const { t } = useI18n()
  const LABELS = ['A', 'B', 'C', 'D']

  const props = defineProps<{ problem: QuizProblem }>()
  const emit = defineEmits<{ update: [problem: QuizProblem] }>()

  const update = (patch: Partial<QuizProblem>) => emit('update', { ...props.problem, ...patch })
</script>
