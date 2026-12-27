<!-- products/src/ui/user/QuizChoice/components/standard/Card.vue -->
<!-- カード型: 選択肢をカード状に並べる。カラー未設定なら従来色を基調にする -->
<template>
  <div v-if="data.question" class="quiz-choice" :style="colorVars">
    <p class="quiz-question">{{ data.question }}</p>
    <ol v-if="choices.length" class="quiz-cards">
      <li
        v-for="(choice, index) in choices"
        :key="index"
        class="quiz-card"
        :class="{ 'is-highlight': data.highlight === index + 1 }"
        :aria-current="data.highlight === index + 1 ? 'true' : undefined"
      >
        <span class="quiz-card-mark">{{ MARKS[index] }}</span>
        <span class="quiz-card-text">{{ choice }}</span>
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
    margin: 0 0 0.75rem;
    padding: 0.5rem 0.75rem;
    border-left: 6px solid var(--qc-accent, #8fb4ff);
    border-radius: 0.5rem;
    background: var(--qc-item, #22336b);
    color: var(--qc-name, #fff);
    font-size: clamp(1.25rem, 5.5cqi, 2.25rem);
    font-weight: 800;
    line-height: 1.35;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .quiz-cards {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* 横幅に余裕があるときは 2 列 */
  @container (min-width: 30rem) {
    .quiz-cards {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .quiz-card {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
    min-height: 4rem;
    padding: 0.75rem 1rem 0.75rem 3.5rem;
    border: 2px solid var(--qc-border, #4a66b0);
    border-radius: 0.75rem;
    background: var(--qc-item, #22336b);
    color: var(--qc-text, #fff);
    font-size: clamp(1rem, 4.5cqi, 1.75rem);
    font-weight: 700;
    box-shadow: 0 2px 0 0 var(--qc-border, #4a66b0);
  }

  .quiz-card-mark {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 0.5rem;
    background: var(--qc-text, #fff);
    color: var(--qc-bg, #14214a);
    font-weight: 900;
  }

  .quiz-card-text {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .quiz-card.is-highlight {
    border-color: var(--qc-accent, #ffd23f);
    background: var(--qc-accent, #ffd23f);
    color: var(--qc-bg, #14214a);
    box-shadow: 0 0 12px 2px var(--qc-accent, #ffd23f);
  }

  .quiz-card.is-highlight .quiz-card-mark {
    background: var(--qc-bg, #14214a);
    color: var(--qc-accent, #ffd23f);
  }
</style>
