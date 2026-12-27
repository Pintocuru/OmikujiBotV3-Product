<!-- products/src/ui/user/QuizChoice/components/standard/Row.vue -->
<!-- 横並び: 選択肢を横一列に並べる(画面下部の細いスペース向け)。収まらないときは折り返す -->
<template>
  <div v-if="data.question" class="quiz-choice" :style="colorVars">
    <p class="quiz-question">{{ data.question }}</p>
    <ol v-if="choices.length" class="quiz-row">
      <li
        v-for="(choice, index) in choices"
        :key="index"
        class="quiz-chip"
        :class="{ 'is-highlight': data.highlight === index + 1 }"
        :aria-current="data.highlight === index + 1 ? 'true' : undefined"
      >
        <span class="quiz-mark">{{ MARKS[index] }}</span>
        <span class="quiz-text">{{ choice }}</span>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { QuizChoiceData, QuizChoiceType } from '@product/types/ui'
  import { useQuizChoiceColorVars } from '../../useQuizChoiceColorVars'

  const MARKS = ['A', 'B', 'C', 'D'] as const

  const props = defineProps<{ data: QuizChoiceData; settings: QuizChoiceType }>()

  const choices = computed(() => props.data.choices.slice(0, MARKS.length))

  const colorVars = useQuizChoiceColorVars(() => props.settings)
</script>

<style scoped>
  .quiz-choice {
    container-type: inline-size;
    width: 100%;
  }

  .quiz-question {
    margin: 0 0 0.5rem;
    text-align: center;
    color: var(--qc-name, #fff);
    font-size: clamp(1.125rem, 5cqi, 2rem);
    font-weight: 800;
    line-height: 1.35;
    text-shadow: 0 1px 6px rgb(0 0 0 / 45%);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .quiz-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .quiz-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    max-width: 100%;
    padding: 0.35rem 0.75rem 0.35rem 0.4rem;
    border: 2px solid var(--qc-border, #4a66b0);
    border-radius: 999px;
    background: var(--qc-item, #22336b);
    color: var(--qc-text, #fff);
    font-size: clamp(0.95rem, 3.5cqi, 1.375rem);
    font-weight: 700;
  }

  .quiz-mark {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 1.6em;
    height: 1.6em;
    border-radius: 50%;
    background: var(--qc-text, #fff);
    color: var(--qc-bg, #14214a);
    font-weight: 900;
  }

  .quiz-text {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .quiz-chip.is-highlight {
    border-color: var(--qc-accent, #ffd23f);
    background: var(--qc-accent, #ffd23f);
    color: var(--qc-bg, #14214a);
    box-shadow: 0 0 10px 2px var(--qc-accent, #ffd23f);
  }

  .quiz-chip.is-highlight .quiz-mark {
    background: var(--qc-bg, #14214a);
    color: var(--qc-accent, #ffd23f);
  }
</style>
