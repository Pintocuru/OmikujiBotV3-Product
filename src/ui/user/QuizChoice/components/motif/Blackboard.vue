<!-- products/src/ui/user/QuizChoice/components/motif/Blackboard.vue -->
<!-- 黒板: 正解の選択肢をチョークの丸で囲む -->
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
          <span class="quiz-answer">
            <span class="quiz-mark">{{ item.mark }}</span>
            <span class="quiz-text">{{ item.text }}</span>
            <AnswerCount v-if="item.count !== undefined" class="quiz-answer-count" :count="item.count" />
          </span>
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
    font-size: clamp(1.25rem, 5.5cqi, 2.25rem);
  }

  .is-long .quiz-question {
    font-size: clamp(1.062rem, 4.12cqi, 1.688rem);
  }

  .quiz-board {
    padding: 1rem 1.25rem 1.25rem;
    border: 10px solid #9a6b3f;
    border-radius: 0.5rem;
    background: var(--qc-bg);
    box-shadow: inset 0 0 24px rgb(0 0 0 / 40%);
    color: var(--qc-text);
  }

  .quiz-question {
    padding-bottom: 0.6rem;
    border-bottom: 2px dashed var(--qc-border);
    color: var(--qc-name);
  }

  .quiz-list {
    display: grid;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }

  .quiz-item {
    display: flex;
    justify-content: center;
    font-size: clamp(1rem, 4.5cqi, 1.75rem);
    font-weight: 700;
  }

  .quiz-answer {
    position: relative;
    display: inline-flex;
    gap: 0.6em;
    min-width: 0;
    max-width: 100%;
    padding: 0.5rem 1.5rem;
  }

  .quiz-item.is-highlight {
    color: var(--qc-accent);
  }

  .is-highlight .quiz-answer::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 4px solid var(--qc-accent);
    border-radius: 50%;
    transform: rotate(-2deg);
    animation: quiz-circle 0.6s ease-out both;
  }

  @keyframes quiz-circle {
    from {
      clip-path: inset(-10% 110% -10% -10%);
    }
    to {
      clip-path: inset(-10% -10% -10% -10%);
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
    align-self: center;
    padding: 0 0.3em;
    border-bottom: 2px dashed currentColor;
    color: var(--qc-text);
  }

  @media (prefers-reduced-motion: reduce) {
    .is-highlight .quiz-answer::after {
      animation: none;
      transition: none;
    }
  }
</style>
