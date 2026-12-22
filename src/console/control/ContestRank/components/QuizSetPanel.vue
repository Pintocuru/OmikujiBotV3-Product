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

    <!-- エラー時 -->
    <ErrorAlert v-if="error">{{ error }}</ErrorAlert>
    <p v-else-if="message" class="text-sm text-success">{{ message }}</p>

    <!-- 問題がない -->
    <p v-if="problemSets.length === 0" class="py-2 text-center text-sm opacity-60">保存した問題セットはありません</p>

    <!-- 問題セットのリスト -->
    <ul v-else class="grid grid-cols-2 gap-1">
      <li
        v-for="set in problemSets"
        :key="set.id"
        class="flex min-w-0 items-center gap-1 rounded-box bg-base-100 p-1"
      >
        <button
          type="button"
          class="btn btn-sm btn-ghost min-w-0 flex-1 justify-start gap-1 px-2"
          :class="{ 'btn-active': draft?.id === set.id }"
          :disabled="busy"
          @click="openSet(set)"
        >
          <span class="min-w-0 flex-1 truncate text-left">{{ set.name }}</span>
          <span class="badge badge-ghost badge-sm shrink-0 tabular-nums">{{ set.problems.length }}問</span>
        </button>
        <div class="dropdown dropdown-end">
          <button
            type="button"
            class="btn btn-sm btn-ghost btn-square"
            :disabled="busy"
            :aria-label="`「${set.name}」のメニュー`"
            title="メニュー"
            tabindex="0"
          >
            <EllipsisVertical class="h-4 w-4" />
          </button>
          <ul
            tabindex="0"
            class="dropdown-content menu z-20 w-52 rounded-box bg-base-100 p-2 shadow"
          >
            <template v-if="draft?.id === set.id">
              <li class="menu-title px-2 py-1">
                <span>問題セット名</span>
              </li>
              <li class="px-1">
                <input
                  v-model="draft.name"
                  type="text"
                  class="input input-sm w-full"
                  aria-label="問題セット名"
                  placeholder="問題セット名"
                  :maxlength="QUIZ_SET_NAME_MAX_LENGTH"
                />
              </li>
            </template>
            <li>
              <button
                type="button"
                :disabled="busy"
                title="エクスポート"
                aria-label="エクスポート"
                @click="download([set], `quiz-${set.id}`)"
              >
                <Download class="h-4 w-4" />
                <span>エクスポート</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                class="text-error"
                :disabled="busy"
                title="削除"
                aria-label="削除"
                @click="removeSet(set)"
              >
                <Trash2 class="h-4 w-4" />
                <span>削除</span>
              </button>
            </li>
          </ul>
        </div>
      </li>
    </ul>
  </section>

  <section v-if="draft" class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <span class="mr-auto min-w-0 truncate font-bold">{{ draft.name || '（名称未設定）' }}</span>
      <span v-if="dirty" class="badge badge-warning">未保存</span>
      <button type="button" class="btn btn-sm btn-primary" :disabled="busy || !valid || !dirty" @click="save">
        <Save class="h-4 w-4" />保存
      </button>
    </div>
    <p v-if="!valid" class="text-xs text-warning">セット名と、すべての問題文を入力すると保存できます</p>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-start">
      <!-- 問題リスト(狭い幅では上に横並び) -->
      <div ref="listArea" class="flex shrink-0 flex-col gap-2 sm:w-56">
        <VueDraggable
          v-model="draft.problems"
          tag="ol"
          handle=".problem-handle"
          :animation="150"
          class="flex gap-1 overflow-x-auto sm:max-h-112 sm:flex-col sm:overflow-x-hidden sm:overflow-y-auto"
        >
          <li
            v-for="(problem, index) in draft.problems"
            :key="problem.id"
            class="flex w-44 shrink-0 items-center gap-1 rounded-box p-1 sm:w-full"
            :class="problem.id === selectedProblemId ? 'bg-primary text-primary-content' : 'bg-base-100'"
            :data-selected="problem.id === selectedProblemId"
          >
            <span class="problem-handle cursor-grab opacity-50" title="ドラッグして並び替え">
              <GripVertical class="h-4 w-4" />
            </span>
            <button
              type="button"
              class="flex min-w-0 flex-1 cursor-pointer items-center gap-1 py-1 text-left text-sm"
              :aria-current="problem.id === selectedProblemId"
              @click="selectedProblemId = problem.id"
            >
              <span class="font-bold tabular-nums">{{ index + 1 }}</span>
              <span class="min-w-0 flex-1 truncate">{{ problem.question.trim() || '(未入力)' }}</span>
              <StickyNote v-if="problem.note" class="h-3 w-3 shrink-0" aria-label="備考あり" />
              <span class="text-xs tabular-nums opacity-70" title="選択肢の数">
                {{ problem.choices.filter((choice) => choice.trim()).length }}択
              </span>
            </button>
          </li>
        </VueDraggable>
        <button
          type="button"
          class="btn btn-sm"
          :disabled="draft.problems.length >= QUIZ_PROBLEM_MAX"
          @click="addProblem"
        >
          <Plus class="h-4 w-4" />問題を追加
        </button>
      </div>

      <!-- 選択中の問題 -->
      <div v-if="selected" class="flex min-w-0 flex-1 flex-col gap-2 rounded-box bg-base-100 p-3">
        <div class="flex items-center gap-2">
          <span class="mr-auto font-bold tabular-nums">{{ selectedIndex + 1 }} / {{ draft.problems.length }}</span>
          <button
            type="button"
            class="btn btn-sm"
            :disabled="!selected.question.trim()"
            title="現在の問題として読み込む(配信画面は変わりません)"
            @click="emit('load', selected)"
          >
            <FileInput class="h-4 w-4" />読み込む
          </button>
          <button
            type="button"
            class="btn btn-sm btn-ghost btn-square text-error"
            title="問題を削除"
            aria-label="問題を削除"
            @click="removeProblem(selectedIndex)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
        <QuizProblemFields :key="selected.id" :problem="selected" @update="draft.problems[selectedIndex] = $event" />
        <div class="flex justify-between gap-2">
          <button type="button" class="btn btn-sm" :disabled="selectedIndex <= 0" @click="selectAt(selectedIndex - 1)">
            <ChevronLeft class="h-4 w-4" />前の問題へ
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :disabled="selectedIndex >= draft.problems.length - 1"
            @click="selectAt(selectedIndex + 1)"
          >
            次の問題へ<ChevronRight class="h-4 w-4" />
          </button>
        </div>
      </div>
      <p v-else class="flex-1 py-4 text-center text-sm opacity-60">「問題を追加」で問題を作れます</p>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, watch } from 'vue'
  import {
    ChevronLeft,
    ChevronRight,
    Download,
    EllipsisVertical,
    FileInput,
    GripVertical,
    ListChecks,
    Plus,
    Save,
    StickyNote,
    Trash2,
    Upload,
  } from '@lucide/vue'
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
  import { createProblem, selectionAfterRemove, serializeProblemSets } from '../scripts/quizProblemSet'
  import QuizProblemFields from './QuizProblemFields.vue'

  const props = defineProps<{ store: ReturnType<typeof useQuizProblemSets> }>()
  const emit = defineEmits<{ load: [problem: QuizProblem] }>()

  // store は画面の本体が持つ 1 つを使い続ける(差し替わらない)
  const {
    problemSets,
    draft,
    dirty,
    selectedProblemId,
    busy,
    error,
    message,
    refresh,
    open,
    create,
    save,
    remove,
    importText,
  } = props.store

  const selectedIndex = computed(
    () => draft.value?.problems.findIndex((problem) => problem.id === selectedProblemId.value) ?? -1
  )
  const selected = computed(() => draft.value?.problems[selectedIndex.value] ?? null)

  const selectAt = (index: number) => {
    const problem = draft.value?.problems[index]
    if (problem) selectedProblemId.value = problem.id
  }
  const addProblem = () => {
    const problem = createProblem()
    draft.value?.problems.push(problem)
    selectedProblemId.value = problem.id
  }

  // 前後への移動や追加で、選択中の行がリストの外に出ないようにする
  const listArea = ref<HTMLElement | null>(null)
  watch(selectedProblemId, async () => {
    await nextTick()
    listArea.value?.querySelector('[data-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })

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
    if (!confirmed || !draft.value) return
    const next = selectionAfterRemove(draft.value.problems, index)
    draft.value.problems.splice(index, 1)
    selectedProblemId.value = next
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
