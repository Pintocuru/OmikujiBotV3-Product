<!-- products/src/console/control/ContestRank/components/QuizSetPanel.vue -->
<!-- 問題セット管理: 一覧・作成・編集・保存・削除・JSON の入出力。配信画面には何も送らない -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="mr-auto flex items-center gap-2 font-bold"><ListChecks class="h-4 w-4" />問題セット</h2>
      <button type="button" class="btn btn-sm btn-primary" :disabled="busy" @click="createSet">
        <Plus class="h-4 w-4" />新規
      </button>
      <button type="button" class="btn btn-sm" :disabled="busy" @click="fileInput?.click()">
        <Upload class="h-4 w-4" />インポート
      </button>
      <button
        type="button"
        class="btn btn-sm"
        :disabled="busy || problemSets.length === 0"
        @click="download(problemSets, 'quiz-problem-sets')"
      >
        <Download class="h-4 w-4" />すべてエクスポート
      </button>
      <input ref="fileInput" type="file" accept=".json,application/json" class="hidden" @change="onFile" />
    </div>

    <ErrorAlert v-if="error">{{ error }}</ErrorAlert>
    <p v-else-if="message" class="text-sm text-success">{{ message }}</p>

    <p v-if="problemSets.length === 0" class="py-2 text-center text-sm opacity-60">保存した問題セットはありません</p>
    <ul v-else class="flex flex-col gap-1">
      <li v-for="set in problemSets" :key="set.id" class="flex items-center gap-2 rounded-box bg-base-100 p-2">
        <button
          type="button"
          class="btn btn-sm btn-ghost min-w-0 flex-1 justify-start"
          :class="{ 'btn-active': draft?.id === set.id }"
          :disabled="busy"
          @click="openSet(set)"
        >
          <span class="truncate">{{ set.name }}</span>
          <span class="badge badge-ghost tabular-nums">{{ set.problems.length }}問</span>
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost btn-square"
          title="エクスポート"
          aria-label="エクスポート"
          :disabled="busy"
          @click="download([set], `quiz-${set.id}`)"
        >
          <Download class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost btn-square text-error"
          title="削除"
          aria-label="削除"
          :disabled="busy"
          @click="removeSet(set)"
        >
          <Trash2 class="h-4 w-4" />
        </button>
      </li>
    </ul>
  </section>

  <section v-if="draft" class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <input
        v-model="draft.name"
        type="text"
        class="input input-sm min-w-0 flex-1 font-bold"
        aria-label="問題セット名"
        placeholder="問題セット名"
        :maxlength="QUIZ_SET_NAME_MAX_LENGTH"
      />
      <span v-if="dirty" class="badge badge-warning">未保存</span>
      <button type="button" class="btn btn-sm btn-primary" :disabled="busy || !valid || !dirty" @click="save">
        <Save class="h-4 w-4" />保存
      </button>
    </div>
    <p v-if="!valid" class="text-xs text-warning">セット名と、すべての問題文を入力すると保存できます</p>

    <VueDraggable
      v-model="draft.problems"
      tag="ol"
      handle=".problem-handle"
      :animation="150"
      class="flex flex-col gap-2"
    >
      <li v-for="(problem, index) in draft.problems" :key="problem.id" class="rounded-box bg-base-100 p-3">
        <div class="mb-2 flex items-center gap-2">
          <span class="problem-handle cursor-grab opacity-50" title="ドラッグして並び替え">
            <GripVertical class="h-4 w-4" />
          </span>
          <span class="mr-auto font-bold tabular-nums">{{ index + 1 }}</span>
          <button
            type="button"
            class="btn btn-sm"
            :disabled="!problem.question.trim()"
            title="現在の問題として読み込む(配信画面は変わりません)"
            @click="emit('load', problem)"
          >
            <FileInput class="h-4 w-4" />読み込む
          </button>
          <button
            type="button"
            class="btn btn-sm btn-ghost btn-square text-error"
            title="問題を削除"
            aria-label="問題を削除"
            @click="removeProblem(index)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
        <QuizProblemFields :problem="problem" @update="draft.problems[index] = $event" />
      </li>
    </VueDraggable>

    <button
      type="button"
      class="btn btn-sm"
      :disabled="draft.problems.length >= QUIZ_PROBLEM_MAX"
      @click="draft.problems.push(createProblem())"
    >
      <Plus class="h-4 w-4" />問題を追加
    </button>
  </section>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { Download, FileInput, GripVertical, ListChecks, Plus, Save, Trash2, Upload } from '@lucide/vue'
  import { VueDraggable } from 'vue-draggable-plus'
  import { dialog } from '@/common/Dialog/dialogState'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import {
    QUIZ_PROBLEM_MAX,
    QUIZ_SET_NAME_MAX_LENGTH,
    QuizProblemSetSchema,
    type QuizProblem,
    type QuizProblemSet,
  } from '@product/types/api'
  import type { useQuizProblemSets } from '../composables/useQuizProblemSets'
  import { createProblem, serializeProblemSets } from '../scripts/quizProblemSet'
  import QuizProblemFields from './QuizProblemFields.vue'

  const props = defineProps<{ store: ReturnType<typeof useQuizProblemSets> }>()
  const emit = defineEmits<{ load: [problem: QuizProblem] }>()

  // store は画面の本体が持つ 1 つを使い続ける(差し替わらない)
  const { problemSets, draft, dirty, busy, error, message, refresh, open, create, save, remove, importText } =
    props.store

  const fileInput = ref<HTMLInputElement | null>(null)
  const valid = computed(() => QuizProblemSetSchema.safeParse(draft.value).success)

  onMounted(refresh)

  const confirmDiscard = async () =>
    !dirty.value ||
    (await dialog.confirm({
      tone: 'warning',
      title: '保存していない変更を破棄しますか?',
      confirmLabel: '破棄する',
    }))

  const createSet = async () => {
    if (await confirmDiscard()) create()
  }
  const openSet = async (set: QuizProblemSet) => {
    if (draft.value?.id === set.id) return
    if (await confirmDiscard()) open(set)
  }

  const removeSet = async (set: QuizProblemSet) => {
    const confirmed = await dialog.confirmDelete({
      title: `「${set.name}」を削除しますか?`,
      text: `この問題セット(${set.problems.length}問)を削除します。元に戻せません。`,
      confirmLabel: '削除',
    })
    if (confirmed) await remove(set.id)
  }

  const removeProblem = async (index: number) => {
    const problem = draft.value?.problems[index]
    if (!problem) return
    const empty = !problem.question && problem.choices.length === 0
    const confirmed =
      empty ||
      (await dialog.confirmDelete({
        title: `${index + 1}問目を削除しますか?`,
        text: '保存すると確定します。',
        confirmLabel: '削除',
      }))
    if (confirmed) draft.value?.problems.splice(index, 1)
  }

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
    input.value = '' // 同じファイルを続けて選べるようにする
    if (file) await importText(await file.text())
  }
</script>
