<!-- products/src/console/control/ContestRank/components/QuizSetList.vue -->
<!-- 問題セット一覧・作成・JSON 入出力 -->
<template>
  <section class="flex flex-col gap-3 rounded-box border border-base-300 bg-base-100 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="mr-auto flex items-center gap-2 text-sm font-bold text-base-content">
        <ListChecks class="h-4 w-4 text-primary" />{{ t('contestRank.quiz.sets') }}
      </h2>
      <button type="button" class="btn btn-sm btn-primary" :disabled="store.busy.value" @click="emit('create')">
        <Plus class="h-4 w-4" />{{ t('contestRank.quiz.create') }}
      </button>
      <button
        type="button"
        class="btn btn-sm btn-ghost btn-square text-base-content/75"
        :disabled="store.busy.value"
        :title="t('contestRank.quiz.import')"
        :aria-label="t('contestRank.quiz.import')"
        @click="fileInput?.click()"
      >
        <Upload class="h-4 w-4" />
      </button>
      <button
        type="button"
        class="btn btn-sm btn-ghost btn-square text-base-content/75"
        :disabled="store.busy.value || store.problemSets.value.length === 0"
        :title="t('contestRank.quiz.exportAll')"
        :aria-label="t('contestRank.quiz.exportAll')"
        @click="download(store.problemSets.value, 'quiz-problem-sets')"
      >
        <Download class="h-4 w-4" />
      </button>
      <input ref="fileInput" type="file" accept=".json,application/json" class="hidden" @change="onFile" />
    </div>
    <ErrorAlert v-if="store.error.value">{{ store.error.value }}</ErrorAlert>
    <p v-else-if="store.message.value" class="text-sm text-success">{{ store.message.value }}</p>
    <p v-if="store.problemSets.value.length === 0" class="py-2 text-center text-sm text-base-content/50">
      {{ t('contestRank.quiz.noSets') }}
    </p>
    <ul v-else class="grid grid-cols-2 gap-1.5">
      <li v-for="set in store.problemSets.value" :key="set.id" class="flex min-w-0 items-center gap-1">
        <button
          type="button"
          class="btn btn-sm min-w-0 flex-1 justify-start border font-normal"
          :class="
            store.draft.value?.id === set.id
              ? 'border-primary/40 bg-primary/12 text-primary font-medium'
              : 'border-base-300/80 bg-base-200/60 text-base-content hover:bg-base-200'
          "
          :disabled="store.busy.value"
          @click="emit('open', set)"
        >
          <span class="min-w-0 flex-1 truncate text-left">{{ set.name }}</span>
          <span
            class="badge badge-sm shrink-0 border-0 bg-base-content/10 text-base-content/75 tabular-nums"
            :title="t('contestRank.quiz.problemCount', { count: set.problems.length })"
          >
            {{ set.problems.length }}
          </span>
        </button>
        <div class="dropdown dropdown-end">
          <button
            type="button"
            class="btn btn-sm btn-ghost btn-square text-base-content/60 hover:text-base-content"
            :disabled="store.busy.value"
            :aria-label="t('contestRank.quiz.setMenu', { name: set.name })"
            :title="t('contestRank.quiz.menu')"
            tabindex="0"
          >
            <EllipsisVertical class="h-4 w-4" />
          </button>
          <ul
            tabindex="0"
            class="dropdown-content menu z-20 w-52 rounded-box border border-base-300 bg-base-100 p-2 shadow-md"
          >
            <template v-if="store.draft.value?.id === set.id">
              <li class="px-1 pb-1">
                <label class="input input-sm flex w-full items-center gap-1.5 bg-base-200/60">
                  <Pencil class="h-3.5 w-3.5 text-base-content/50" />
                  <input
                    v-model="store.draft.value.name"
                    type="text"
                    class="min-w-0 flex-1"
                    :aria-label="t('contestRank.quiz.setName')"
                    :placeholder="t('contestRank.quiz.setName')"
                    :maxlength="QUIZ_SET_NAME_MAX_LENGTH"
                  />
                </label>
              </li>
            </template>
            <li>
              <button type="button" :disabled="store.busy.value" @click="download([set], `quiz-${set.id}`)">
                <Download class="h-4 w-4 text-base-content/70" /><span>{{ t('contestRank.quiz.exportJson') }}</span>
              </button>
            </li>
            <li>
              <button type="button" class="text-error" :disabled="store.busy.value" @click="emit('remove', set)">
                <Trash2 class="h-4 w-4" /><span>{{ t('contestRank.common.delete') }}</span>
              </button>
            </li>
          </ul>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref } from 'vue'
  import { Download, EllipsisVertical, ListChecks, Pencil, Plus, Trash2, Upload } from '@lucide/vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import { QUIZ_SET_NAME_MAX_LENGTH, type QuizProblemSet } from '@product/types/api'
  import type { useQuizProblemSets } from '../composables/useQuizProblemSets'
  import { serializeProblemSets } from '../scripts/quizProblemSet'

  const { t } = useI18n()
  const props = defineProps<{ store: ReturnType<typeof useQuizProblemSets> }>()
  const emit = defineEmits<{
    create: []
    open: [set: QuizProblemSet]
    remove: [set: QuizProblemSet]
  }>()

  const store = props.store
  const fileInput = ref<HTMLInputElement | null>(null)

  /** 保存済みの内容を書き出す(編集中の下書きは含まない) */
  const download = (sets: readonly QuizProblemSet[], fileName: string) => {
    const url = URL.createObjectURL(new Blob([serializeProblemSets(sets)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${fileName}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const onFile = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (file) await props.store.importText(await file.text())
  }
</script>
