<!-- products/src/ui/user/QuizChoice/components/standard/Row.vue -->
<!-- 横並び: 画面下部の細いスペース向け。収まらないときは折り返す -->
<template>
  <div v-if="data.question" class="quiz-choice" :class="rootClass" :style="colorVars">
    <p class="quiz-question">{{ data.question }}</p>
    <ol v-if="items.length" class="quiz-row">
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
    font-size: clamp(1.125rem, 5cqi, 2rem);
  }

  .is-long .quiz-question {
    font-size: clamp(0.956rem, 3.75cqi, 1.5rem);
  }

  .quiz-question {
    margin-bottom: 0.5rem;
    color: var(--qc-name);
    text-shadow:
      0 0 4px var(--qc-bg),
      0 1px 6px rgb(0 0 0 / 60%);
  }

  .quiz-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }

  .quiz-item {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    max-width: 100%;
    padding: 0.35rem 0.9rem 0.35rem 0.4rem;
    border: 2px solid var(--qc-border);
    border-radius: 999px;
    background: var(--qc-item);
    color: var(--qc-text);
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
    background: var(--qc-text);
    color: var(--qc-bg);
    font-weight: 900;
  }

  .quiz-item.is-highlight {
    border-color: var(--qc-accent);
    background: var(--qc-accent);
    color: var(--qc-bg);
    box-shadow: 0 0 10px 2px var(--qc-accent);
  }

  .is-highlight .quiz-mark {
    background: var(--qc-bg);
    color: var(--qc-accent);
  }

  .quiz-answer-count {
    padding-left: 0.5em;
    border-left: 2px solid currentColor;
  }

  @media (prefers-reduced-motion: reduce) {
    .quiz-item {
      animation: none;
      transition: none;
    }
  }
</style>
