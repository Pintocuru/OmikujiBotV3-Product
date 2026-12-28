<!-- products/src/console/control/ContestRank/components/CurrentProblemPanel.vue -->
<!-- 現在の問題の編集と、QuizChoice への公開・非公開・強調 -->
<template>
  <section class="flex flex-col gap-2 rounded-box bg-base-200 p-3">
    <div class="flex items-center gap-2">
      <h2 class="mr-auto flex items-center gap-2 font-bold">
        <ListChecks class="h-4 w-4" />{{ t('contestRank.currentProblem.title') }}
      </h2>
      <span v-if="!publish.ready.value" class="badge badge-ghost">{{ t('contestRank.currentProblem.restoring') }}</span>
      <span v-else-if="publish.published.value" class="badge badge-success">{{
        t('contestRank.currentProblem.published')
      }}</span>
      <span v-if="unsent" class="badge badge-warning" :title="t('contestRank.currentProblem.unsentHint')">{{
        t('contestRank.currentProblem.unsent')
      }}</span>
      <button
        v-if="problem"
        type="button"
        class="btn btn-sm btn-ghost btn-square"
        :title="t('contestRank.currentProblem.closeHint')"
        :aria-label="t('contestRank.common.close')"
        @click="emit('close')"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <ErrorAlert v-if="publish.error.value">{{ publish.error.value }}</ErrorAlert>

    <QuizProblemFields v-if="problem" :problem="problem" @update="emit('update', $event)" />
    <p v-else class="truncate text-sm">{{ publish.published.value?.question }}</p>

    <div class="flex flex-wrap items-center gap-2">
      <!-- 公開・非公開のトグル。公開中(未反映でない)なら非公開へ、それ以外は公開(反映)へ -->
      <button
        type="button"
        class="btn btn-sm"
        :class="isLive ? '' : 'btn-primary'"
        :aria-pressed="isLive"
        :disabled="toggleDisabled"
        @click="togglePublish"
      >
        <EyeOff v-if="isLive" class="h-4 w-4" />
        <Eye v-else class="h-4 w-4" />
        {{ isLive ? t('contestRank.currentProblem.unpublish') : t('contestRank.currentProblem.publish') }}
      </button>
      <template v-if="publish.published.value">
        <span class="ml-2 flex items-center gap-1 text-sm opacity-70"
          ><Highlighter class="h-4 w-4" />{{ t('contestRank.currentProblem.highlight') }}</span
        >
        <button
          v-for="(choice, index) in publish.published.value.choices"
          :key="index"
          type="button"
          class="btn btn-sm btn-square"
          :class="{ 'btn-accent': publish.published.value.highlight === index + 1 }"
          :aria-pressed="publish.published.value.highlight === index + 1"
          :title="unsent ? t('contestRank.currentProblem.unsentHint') : choice"
          :disabled="!publish.ready.value || publish.busy.value || !choice || unsent"
          @click="publish.highlight(index + 1)"
        >
          {{ 'ABCD'[index] }}
        </button>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { Eye, EyeOff, Highlighter, ListChecks, X } from '@lucide/vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import type { QuizProblem } from '@product/types/api'
  import type { useQuizPublish } from '../composables/useQuizPublish'
  import { toQuizChoiceData } from '../scripts/quizProblemSet'
  import QuizProblemFields from './QuizProblemFields.vue'

  const { t } = useI18n()
  const props = defineProps<{ problem: QuizProblem | null; publish: ReturnType<typeof useQuizPublish> }>()
  const emit = defineEmits<{ update: [problem: QuizProblem]; close: [] }>()

  /** 公開中の内容(サーバー)と、編集中の問題が違う。違う間は、公開中の旧問題を誤って強調しないよう強調を止める */
  const unsent = computed(() => {
    const published = props.publish.published.value
    if (!published || !props.problem) return false
    const next = toQuizChoiceData(props.problem)
    return JSON.stringify([next.question, next.choices]) !== JSON.stringify([published.question, published.choices])
  })

  /** 公開中で、編集中の内容も公開内容と一致している */
  const isLive = computed(() => Boolean(props.publish.published.value) && !unsent.value)
  const toggleDisabled = computed(
    () =>
      !props.publish.ready.value ||
      props.publish.busy.value ||
      (!isLive.value && !props.problem?.question.trim())
  )
  const togglePublish = () => {
    if (isLive.value) void props.publish.unpublish()
    else if (props.problem) void props.publish.publish(props.problem)
  }
</script>
