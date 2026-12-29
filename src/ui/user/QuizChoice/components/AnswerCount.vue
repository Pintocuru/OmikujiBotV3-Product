<!-- products/src/ui/user/QuizChoice/components/AnswerCount.vue -->
<!-- 回答人数。見た目は使う側のバリエーションで決める。0 人も表示して、配置が動かないようにする -->
<template>
  <span class="quiz-count">
    <Users v-if="icon" class="quiz-count-icon" aria-hidden="true" />
    <span v-else aria-hidden="true">×</span>
    {{ count }}
  </span>
</template>

<script setup lang="ts">
  import { Users } from '@lucide/vue'

  withDefaults(defineProps<{ count: number; icon?: boolean }>(), { icon: true })
</script>

<style scoped>
  .quiz-count {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 0.25em;
    font-size: 0.7em;
    font-weight: 700;
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .quiz-count-icon {
    width: 1em;
    height: 1em;
  }
</style>
