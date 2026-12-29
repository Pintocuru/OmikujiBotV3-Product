<!-- products/src/ui/user/QuizChoice/components/standard/Standard.vue -->
<!-- 標準: 枠+丸記号 -->
<template>
  <div v-if="data.question" class="quiz-choice" :class="rootClass" :style="colorVars">
    <div class="quiz-board">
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
    font-size: clamp(1.25rem, 6cqi, 2.5rem);
  }

  .is-long .quiz-question {
    font-size: clamp(1.062rem, 4.5cqi, 1.875rem);
  }

  .quiz-board {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
    border: 3px solid var(--qc-accent);
    border-radius: 1.25rem;
    background: var(--qc-bg);
    color: var(--qc-text);
  }

  .quiz-question {
    padding: 0.25rem 0.5rem;
    color: var(--qc-name);
  }

  .quiz-list {
    display: grid;
    gap: 0.5rem;
  }

  .quiz-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 0.75rem;
    border: 2px solid var(--qc-border);
    border-radius: 999px;
    background: var(--qc-item);
    font-size: clamp(1rem, 4.5cqi, 1.875rem);
    font-weight: 700;
  }

  .quiz-mark {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 1.8em;
    height: 1.8em;
    border-radius: 50%;
    background: var(--qc-text);
    color: var(--qc-bg);
    font-weight: 900;
  }

  .quiz-item.is-highlight {
    border-color: var(--qc-text);
    background: var(--qc-accent);
    color: var(--qc-bg);
    animation: quiz-glow 1.2s ease-in-out infinite alternate;
  }

  .is-highlight .quiz-mark {
    background: var(--qc-bg);
    color: var(--qc-accent);
  }

  @keyframes quiz-glow {
    from {
      box-shadow: 0 0 4px var(--qc-accent);
    }
    to {
      box-shadow: 0 0 18px 4px var(--qc-accent);
    }
  }

  /* 横幅に余裕があるときは 2 列。3 択の最後は 2 列ぶん使う */
  @container (min-width: 36rem) {
    .quiz-list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .quiz-item:last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }
  }

  .quiz-answer-count {
    margin-left: auto;
    padding: 0.1em 0.6em;
    border-radius: 999px;
    background: var(--qc-bg);
    color: var(--qc-text);
  }

  @media (prefers-reduced-motion: reduce) {
    .quiz-item.is-highlight {
      animation: none;
      transition: none;
    }
  }
</style>
