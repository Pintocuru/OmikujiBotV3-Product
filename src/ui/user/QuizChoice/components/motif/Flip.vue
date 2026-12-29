<!-- products/src/ui/user/QuizChoice/components/motif/Flip.vue -->
<!-- フリップ札: 正解の札が持ち上がる -->
<template>
  <div v-if="data.question" class="quiz-choice" :class="rootClass" :style="colorVars">
    <p class="quiz-question">{{ data.question }}</p>
    <ol v-if="items.length" class="quiz-list">
      <li
        v-for="item in items"
        :key="item.mark"
        class="quiz-item"
        :class="{ 'is-highlight': item.highlight }"
        :aria-current="item.highlight ? 'true' : undefined"
      >
        <span class="quiz-mark">{{ item.mark }}</span>
        <span class="quiz-text">{{ item.text }}</span>
        <AnswerCount v-if="item.count !== undefined" class="quiz-answer-count" :count="item.count" />
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
  import AnswerCount from '../AnswerCount.vue'
  import type { QuizChoiceComponentProps } from '../../QuizChoiceRegistry'
  import { useQuizChoiceView } from '../../useQuizChoiceView'

  const props = defineProps<QuizChoiceComponentProps>()
  const { items, rootClass, colorVars } = useQuizChoiceView(props)
</script>

<style scoped>
  .quiz-choice {
    container-type: inline-size;
    width: 100%;
  }

  .quiz-question {
    margin: 0;
    font-weight: 800;
    line-height: 1.35;
    text-align: center;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .quiz-item,
  .quiz-text {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .quiz-item {
    transition: opacity 0.3s;
  }

  .has-highlight .quiz-item:not(.is-highlight) {
    opacity: 0.6;
  }

  .quiz-question {
    font-size: clamp(1.25rem, 5cqi, 2.25rem);
  }

  .is-long .quiz-question {
    font-size: clamp(1.062rem, 3.75cqi, 1.688rem);
  }

  .quiz-question {
    margin-bottom: 1.25rem;
    padding: 0.75rem 1rem;
    border-bottom: 8px solid #d9483b;
    background: var(--qc-bg);
    color: var(--qc-name);
  }

  .quiz-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
    padding-top: 0.75rem;
  }

  .quiz-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.6rem;
    min-height: 7rem;
    padding: 0.6rem 0.5rem 0.9rem;
    border: 3px solid var(--qc-border);
    border-radius: 0.4rem;
    background: var(--qc-bg);
    box-shadow: 0 4px 8px rgb(0 0 0 / 35%);
    color: var(--qc-text);
    font-size: clamp(1rem, 3.5cqi, 1.625rem);
    font-weight: 800;
    text-align: center;
    transform: rotate(-2deg);
    transition:
      transform 0.3s,
      opacity 0.3s;
  }

  .quiz-item:nth-child(even) {
    transform: rotate(2deg);
  }

  .quiz-item.is-highlight {
    border-color: var(--qc-text);
    background: var(--qc-accent);
    transform: translateY(-0.75rem) scale(1.04);
  }

  .quiz-mark {
    font-size: 1.4em;
    font-weight: 900;
  }

  /* 2 列のとき、3 択の最後は 2 列ぶん使う */
  .quiz-item:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }

  @container (min-width: 36rem) {
    .quiz-item:last-child:nth-child(odd) {
      grid-column: auto;
    }

    .quiz-list {
      grid-template-columns: none;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 1fr);
    }
  }

  .quiz-answer-count {
    margin-top: auto;
    min-width: 4em;
    padding: 0.1em 0.6em;
    border-top: 3px solid #d9483b;
    background: var(--qc-text);
    color: var(--qc-bg);
  }

  @media (prefers-reduced-motion: reduce) {
    .quiz-item {
      animation: none;
      transition: none;
    }
  }
</style>
