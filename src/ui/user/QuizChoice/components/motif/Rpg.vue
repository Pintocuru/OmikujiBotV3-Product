<!-- products/src/ui/user/QuizChoice/components/motif/Rpg.vue -->
<!-- RPGコマンド窓: 正解の選択肢へ ▶ カーソルが付く -->
<template>
  <div v-if="data.question" class="quiz-choice" :class="rootClass" :style="colorVars">
    <p class="quiz-question quiz-window">{{ data.question }}</p>
    <ol v-if="items.length" class="quiz-window quiz-list">
      <li
        v-for="item in items"
        :key="item.mark"
        class="quiz-item"
        :class="{ 'is-highlight': item.highlight }"
        :aria-current="item.highlight ? 'true' : undefined"
      >
        <span class="quiz-cursor" aria-hidden="true">▶</span>
        <span class="quiz-mark">{{ item.mark }}</span>
        <span class="quiz-text">{{ item.text }}</span>
        <AnswerCount v-if="item.count !== undefined" class="quiz-answer-count" :count="item.count" :icon="false" />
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
    font-size: clamp(1.125rem, 5cqi, 2rem);
  }

  .is-long .quiz-question {
    font-size: clamp(0.956rem, 3.75cqi, 1.5rem);
  }

  .quiz-window {
    border: 6px double var(--qc-text);
    border-radius: 0.5rem;
    background: var(--qc-bg);
    color: var(--qc-text);
  }

  .quiz-question {
    margin-bottom: 0.5rem;
    padding: 0.75rem 1rem;
    color: var(--qc-name);
    text-align: left;
    letter-spacing: 0.06em;
  }

  .quiz-list {
    padding: 0.5rem 0.75rem;
  }

  .quiz-item {
    display: flex;
    align-items: baseline;
    gap: 0.6em;
    padding: 0.3rem 0;
    font-size: clamp(1rem, 4.5cqi, 1.75rem);
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  .quiz-cursor {
    visibility: hidden;
    flex-shrink: 0;
  }

  .quiz-item.is-highlight {
    color: var(--qc-accent);
  }

  .is-highlight .quiz-cursor {
    visibility: visible;
    animation: quiz-cursor 0.8s steps(2, jump-none) infinite;
  }

  @keyframes quiz-cursor {
    to {
      opacity: 0;
    }
  }

  .quiz-answer-count {
    margin-left: auto;
    padding-left: 0.5em;
  }

  @media (prefers-reduced-motion: reduce) {
    .is-highlight .quiz-cursor {
      animation: none;
      transition: none;
    }
  }
</style>
