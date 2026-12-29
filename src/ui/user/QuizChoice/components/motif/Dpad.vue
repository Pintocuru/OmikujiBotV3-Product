<!-- products/src/ui/user/QuizChoice/components/motif/Dpad.vue -->
<!-- 十字ボタン配置: A=上 B=右 C=下 D=左。狭いときは縦並び。ボタンの4色は固定 -->
<template>
  <div v-if="data.question" class="quiz-choice" :class="rootClass" :style="colorVars">
    <div class="quiz-pad">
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
    font-size: clamp(1rem, 3cqi, 1.75rem);
  }

  .is-long .quiz-question {
    font-size: clamp(0.85rem, 2.25cqi, 1.312rem);
  }

  .quiz-pad {
    display: grid;
    gap: 0.5rem;
  }

  .quiz-question {
    padding: 0.75rem;
    border-radius: 1rem;
    background: var(--qc-bg);
    color: var(--qc-name);
  }

  .quiz-list {
    display: grid;
    gap: 0.5rem;
  }

  .quiz-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6em;
    padding: 0.6rem 1rem;
    border: 3px solid transparent;
    border-radius: 999px;
    box-shadow: 0 6px 0 rgb(0 0 0 / 40%);
    color: var(--qc-text);
    font-size: clamp(1rem, 3.2cqi, 1.625rem);
    font-weight: 800;
    text-shadow: 0 1px 3px rgb(0 0 0 / 45%);
  }

  .quiz-item:nth-child(1) {
    background: #3d6fd1;
  }

  .quiz-item:nth-child(2) {
    background: #b84a6a;
  }

  .quiz-item:nth-child(3) {
    background: #2f8f5b;
  }

  .quiz-item:nth-child(4) {
    background: #7a55b8;
  }

  /* 押し込まれた表現 */
  .quiz-item.is-highlight {
    border-color: var(--qc-text);
    background: var(--qc-accent);
    box-shadow: 0 0 14px 3px var(--qc-accent);
    color: var(--qc-bg);
    text-shadow: none;
    transform: translateY(6px);
  }

  @container (min-width: 30rem) {
    .quiz-pad,
    .quiz-list {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr);
    }

    .quiz-list {
      display: contents;
    }

    .quiz-question {
      grid-area: 2 / 2;
      align-self: center;
    }

    .quiz-item {
      align-self: center;
    }

    .quiz-item:nth-child(1) {
      grid-area: 1 / 2;
    }

    .quiz-item:nth-child(2) {
      grid-area: 2 / 3;
    }

    .quiz-item:nth-child(3) {
      grid-area: 3 / 2;
    }

    .quiz-item:nth-child(4) {
      grid-area: 2 / 1;
    }
  }

  .quiz-answer-count {
    padding: 0.1em 0.5em;
    border-radius: 999px;
    background: rgb(0 0 0 / 35%);
    color: #fff;
  }

  @media (prefers-reduced-motion: reduce) {
    .quiz-item {
      animation: none;
      transition: none;
    }
  }
</style>
