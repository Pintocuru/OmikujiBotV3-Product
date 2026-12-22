<!-- 問題セットの下書き編集・問題の追加削除・並び替え -->
<template>
  <section v-if="store.draft.value" class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <span class="mr-auto min-w-0 truncate font-bold">{{ store.draft.value.name || '名称未設定' }}</span>
      <span v-if="store.dirty.value" class="badge badge-warning badge-sm">未保存</span>
      <button
        type="button"
        class="btn btn-sm btn-primary"
        :disabled="store.busy.value || !valid || !store.dirty.value"
        @click="store.save"
      >
        <Save class="h-4 w-4" />保存
      </button>
    </div>
    <p v-if="!valid" class="text-xs text-warning">セット名・全問題文を入力してください</p>
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div ref="listArea" class="flex shrink-0 flex-col gap-2 sm:w-56">
        <VueDraggable
          v-model="store.draft.value.problems"
          tag="ol"
          handle=".problem-handle"
          :animation="150"
          class="flex gap-1 overflow-x-auto sm:max-h-112 sm:flex-col sm:overflow-x-hidden sm:overflow-y-auto"
        >
          <li
            v-for="(problem, index) in store.draft.value.problems"
            :key="problem.id"
            class="flex w-44 shrink-0 items-center gap-1 rounded-box p-1 sm:w-full"
            :class="problem.id === store.selectedProblemId.value ? 'bg-primary text-primary-content' : 'bg-base-100'"
            :data-selected="problem.id === store.selectedProblemId.value"
          >
            <span class="problem-handle cursor-grab opacity-50" title="ドラッグして並び替え">
              <GripVertical class="h-4 w-4" />
            </span>
            <button
              type="button"
              class="flex min-w-0 flex-1 cursor-pointer items-center gap-1 py-1 text-left text-sm"
              :aria-current="problem.id === store.selectedProblemId.value"
              @click="store.selectedProblemId.value = problem.id"
            >
              <span class="font-bold tabular-nums">{{ index + 1 }}</span>
              <span class="min-w-0 flex-1 truncate">{{ problem.question.trim() || '(未入力)' }}</span>
              <StickyNote v-if="problem.note" class="h-3 w-3 shrink-0" aria-label="備考あり" />
              <span
                class="text-xs tabular-nums opacity-70"
                :title="`${problem.choices.filter((choice) => choice.trim()).length}択`"
              >
                {{ problem.choices.filter((choice) => choice.trim()).length }}
              </span>
            </button>
          </li>
        </VueDraggable>
        <button
          type="button"
          class="btn btn-sm"
          :disabled="store.draft.value.problems.length >= QUIZ_PROBLEM_MAX"
          title="問題を追加"
          @click="addProblem"
        >
          <Plus class="h-4 w-4" />追加
        </button>
      </div>
      <div v-if="selected" class="flex min-w-0 flex-1 flex-col gap-2 rounded-box bg-base-100 p-3">
        <div class="flex items-center gap-2">
          <span class="mr-auto font-bold tabular-nums"
            >{{ selectedIndex + 1 }} / {{ store.draft.value.problems.length }}</span
          >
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
        <QuizProblemFields
          :key="selected.id"
          :problem="selected"
          @update="store.draft.value.problems[selectedIndex] = $event"
        />
        <div class="flex justify-between gap-2">
          <button
            type="button"
            class="btn btn-sm"
            :disabled="selectedIndex <= 0"
            title="前の問題へ"
            aria-label="前の問題へ"
            @click="selectAt(selectedIndex - 1)"
          >
            <ChevronLeft class="h-4 w-4" />前へ
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :disabled="selectedIndex >= store.draft.value.problems.length - 1"
            title="次の問題へ"
            aria-label="次の問題へ"
            @click="selectAt(selectedIndex + 1)"
          >
            次へ<ChevronRight class="h-4 w-4" />
          </button>
        </div>
      </div>
      <p v-else class="flex-1 py-4 text-center text-sm opacity-60">問題なし</p>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue'
  import { ChevronLeft, ChevronRight, FileInput, GripVertical, Plus, Save, StickyNote, Trash2 } from '@lucide/vue'
  import { VueDraggable } from 'vue-draggable-plus'
  import { dialog } from '@/common/Dialog/dialogState'
  import { QUIZ_PROBLEM_MAX, QuizProblemSetSchema, type QuizProblem } from '@product/types/api'
  import type { useQuizProblemSets } from '../composables/useQuizProblemSets'
  import { createProblem, selectionAfterRemove } from '../scripts/quizProblemSet'
  import QuizProblemFields from './QuizProblemFields.vue'

  const props = defineProps<{ store: ReturnType<typeof useQuizProblemSets> }>()
  const emit = defineEmits<{ load: [problem: QuizProblem] }>()
  const store = props.store

  const selectedIndex = computed(
    () =>
      props.store.draft.value?.problems.findIndex((problem) => problem.id === props.store.selectedProblemId.value) ?? -1
  )
  const selected = computed(() => props.store.draft.value?.problems[selectedIndex.value] ?? null)
  const valid = computed(() => QuizProblemSetSchema.safeParse(props.store.draft.value).success)

  const selectAt = (index: number) => {
    const problem = props.store.draft.value?.problems[index]
    if (problem) props.store.selectedProblemId.value = problem.id
  }
  const addProblem = () => {
    const problem = createProblem()
    props.store.draft.value?.problems.push(problem)
    props.store.selectedProblemId.value = problem.id
  }

  const listArea = ref<HTMLElement | null>(null)
  watch(
    () => props.store.selectedProblemId.value,
    async () => {
      await nextTick()
      listArea.value?.querySelector('[data-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  )

  const removeProblem = async (index: number) => {
    const problem = props.store.draft.value?.problems[index]
    if (!problem) return
    const empty = !problem.question && problem.choices.length === 0
    const confirmed =
      empty ||
      (await dialog.confirmDelete({
        title: `${index + 1}問目を削除しますか?`,
        text: '保存すると確定します。',
        confirmLabel: '削除',
      }))
    if (!confirmed || !props.store.draft.value) return
    const next = selectionAfterRemove(props.store.draft.value.problems, index)
    props.store.draft.value.problems.splice(index, 1)
    props.store.selectedProblemId.value = next
  }
</script>
