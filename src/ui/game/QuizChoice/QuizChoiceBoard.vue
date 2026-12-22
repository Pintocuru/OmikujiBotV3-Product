<!-- products/src/ui/game/QuizChoice/QuizChoiceBoard.vue -->
<!-- 表示専用。data だけで動く(ストア・通信に依存しない) -->
<template>
  <div v-if="data.question" class="quiz-choice">
    <div class="quiz-board">
      <p class="quiz-question">{{ data.question }}</p>
      <ol v-if="choices.length" class="quiz-list">
        <li
          v-for="(choice, index) in choices"
          :key="index"
          class="quiz-item"
          :class="{ 'is-highlight': data.highlight === index + 1 }"
          :aria-current="data.highlight === index + 1 ? 'true' : undefined"
        >
          <span class="quiz-mark">{{ MARKS[index] }}</span>
          <span class="quiz-text">{{ choice }}</span>
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { QuizChoiceData } from '@product/types/ui'

  const MARKS = ['A', 'B', 'C', 'D'] as const

  const props = defineProps<{ data: QuizChoiceData }>()

  const choices = computed(() => props.data.choices.slice(0, MARKS.length))
</script>

<style scoped>
  .quiz-choice {
    container-type: inline-size;
    width: 100%;
  }

  .quiz-board {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
    border: 3px solid #8fb4ff;
    border-radius: 1.25rem;
    background: #14214a;
    color: #fff;
  }

  .quiz-question {
    margin: 0;
    padding: 0.25rem 0.5rem;
    font-size: clamp(1.25rem, 6cqi, 2.5rem);
    font-weight: 800;
    line-height: 1.35;
    text-align: center;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .quiz-list {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .quiz-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
    padding: 0.5rem 0.75rem;
    border: 2px solid #4a66b0;
    border-radius: 999px;
    background: #22336b;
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
    background: #fff;
    color: #14214a;
    font-weight: 900;
  }

  .quiz-text {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .quiz-item.is-highlight {
    border-color: #fff;
    background: #ffd23f;
    color: #14214a;
    animation: quiz-glow 1.2s ease-in-out infinite alternate;
  }

  .is-highlight .quiz-mark {
    background: #14214a;
    color: #ffd23f;
  }

  /* 横幅に余裕があるときは 2 列 */
  @container (min-width: 36rem) {
    .quiz-list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @keyframes quiz-glow {
    from {
      box-shadow: 0 0 4px #ffd23f;
    }
    to {
      box-shadow: 0 0 18px 4px #ffd23f;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .quiz-item.is-highlight {
      animation: none;
      box-shadow: 0 0 12px #ffd23f;
    }
  }
</style>
