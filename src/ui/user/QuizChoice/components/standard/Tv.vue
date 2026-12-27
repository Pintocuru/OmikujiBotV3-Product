<!-- products/src/ui/user/QuizChoice/components/standard/Tv.vue -->
<!-- テレビクイズ風: 問題文を大きく、選択肢に A〜D の四角いラベルを付ける。カラー未設定なら従来色を基調にする -->
<template>
  <div v-if="data.question" class="quiz-choice" :style="colorVars">
    <p class="quiz-question">{{ data.question }}</p>
    <ol v-if="choices.length" class="quiz-answers">
      <li
        v-for="(choice, index) in choices"
        :key="index"
        class="quiz-answer"
        :class="{ 'is-highlight': data.highlight === index + 1 }"
        :aria-current="data.highlight === index + 1 ? 'true' : undefined"
      >
        <span class="quiz-label">{{ MARKS[index] }}</span>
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
    margin: 0 0 1rem;
    text-align: center;
    color: var(--qc-name, #fff);
    font-size: clamp(1.5rem, 8cqi, 3.5rem);
    font-weight: 900;
    line-height: 1.25;
    text-shadow:
      0 2px 0 var(--qc-bg, #14214a),
      0 4px 14px rgb(0 0 0 / 60%);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .quiz-answers {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* 横幅に余裕があるときは 2 列 */
  @container (min-width: 36rem) {
    .quiz-answers {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .quiz-answer {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    min-width: 0;
    padding: 0.6rem 0.9rem;
    border: 3px solid var(--qc-border, #4a66b0);
    border-radius: 0.5rem;
    background: var(--qc-item, #22336b);
    color: var(--qc-text, #fff);
    font-size: clamp(1.05rem, 4.5cqi, 1.75rem);
    font-weight: 800;
  }

  .quiz-label {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 2.2em;
    height: 2.2em;
    border: 2px solid var(--qc-text, #fff);
    border-radius: 0.35rem;
    background: var(--qc-accent, #ffd23f);
    color: var(--qc-bg, #14214a);
    font-weight: 900;
  }

  .quiz-text {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .quiz-answer.is-highlight {
    border-color: var(--qc-text, #fff);
    background: var(--qc-accent, #ffd23f);
    color: var(--qc-bg, #14214a);
    animation: quiz-blink 0.9s ease-in-out infinite alternate;
  }

  .quiz-answer.is-highlight .quiz-label {
    background: var(--qc-bg, #14214a);
    border-color: var(--qc-text, #fff);
    color: var(--qc-text, #fff);
  }

  @keyframes quiz-blink {
    from {
      box-shadow: 0 0 2px 0 var(--qc-text, #fff);
    }
    to {
      box-shadow: 0 0 16px 4px var(--qc-text, #fff);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .quiz-answer.is-highlight {
      animation: none;
      box-shadow: 0 0 12px 2px var(--qc-text, #fff);
    }
  }
</style>
