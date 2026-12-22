<!-- products/src/console/control/ContestRank/components/CurrentProblemPanel.vue -->
<!-- 現在の問題の編集と、QuizChoice への公開・非公開・強調 -->
<template>
  <section class="flex flex-col gap-2 rounded-box bg-base-200 p-3">
    <div class="flex items-center gap-2">
      <h2 class="mr-auto flex items-center gap-2 font-bold"><ListChecks class="h-4 w-4" />現在の問題</h2>
      <span v-if="!publish.ready.value" class="badge badge-ghost">復元中</span>
      <span v-else-if="publish.published.value" class="badge badge-success">公開中</span>
      <span v-if="unsent" class="badge badge-warning" title="「公開」を押すと反映します">未反映</span>
      <button
        v-if="problem"
        type="button"
        class="btn btn-sm btn-ghost btn-square"
        title="閉じる(公開中の表示は変わりません)"
        aria-label="閉じる"
        @click="emit('close')"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <ErrorAlert v-if="publish.error.value">{{ publish.error.value }}</ErrorAlert>

    <QuizProblemFields v-if="problem" :problem="problem" @update="emit('update', $event)" />
    <p v-else class="truncate text-sm">{{ publish.published.value?.question }}</p>

    <div class="flex flex-wrap items-center gap-2">
      <button
        v-if="problem"
        type="button"
        class="btn btn-sm btn-primary"
        :disabled="!publish.ready.value || publish.busy.value || !problem.question.trim()"
        @click="publish.publish(problem)"
      >
        <Eye class="h-4 w-4" />公開
      </button>
      <button
        type="button"
        class="btn btn-sm"
        :disabled="!publish.ready.value || publish.busy.value || !publish.published.value"
        @click="publish.unpublish()"
      >
        <EyeOff class="h-4 w-4" />非公開
      </button>
      <template v-if="publish.published.value">
        <span class="ml-2 flex items-center gap-1 text-sm opacity-70"><Highlighter class="h-4 w-4" />強調</span>
        <button
          v-for="(choice, index) in publish.published.value.choices"
          :key="index"
          type="button"
          class="btn btn-sm btn-square"
          :class="{ 'btn-accent': publish.published.value.highlight === index + 1 }"
          :aria-pressed="publish.published.value.highlight === index + 1"
          :title="choice"
          :disabled="!publish.ready.value || publish.busy.value || !choice"
          @click="publish.highlight(index + 1)"
        >
          {{ 'ABCD'[index] }}
        </button>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Eye, EyeOff, Highlighter, ListChecks, X } from '@lucide/vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import type { QuizProblem } from '@product/types/api'
  import type { useQuizPublish } from '../composables/useQuizPublish'
  import { toQuizChoiceData } from '../scripts/quizProblemSet'
  import QuizProblemFields from './QuizProblemFields.vue'

  const props = defineProps<{ problem: QuizProblem | null; publish: ReturnType<typeof useQuizPublish> }>()
  const emit = defineEmits<{ update: [problem: QuizProblem]; close: [] }>()

  /** 公開中の内容(サーバー)と、編集中の問題が違う */
  const unsent = computed(() => {
    const published = props.publish.published.value
    if (!published || !props.problem) return false
    const next = toQuizChoiceData(props.problem)
    return JSON.stringify([next.question, next.choices]) !== JSON.stringify([published.question, published.choices])
  })
</script>
