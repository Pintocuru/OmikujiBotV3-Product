<!-- 問題セット管理: 一覧と編集画面を組み立てる -->
<template>
  <div class="flex flex-col gap-3">
    <QuizSetList :store="store" @create="createSet" @open="openSet" @remove="removeSet" />
    <QuizProblemEditor :store="store" @load="emit('load', $event)" />
  </div>
</template>

<script setup lang="ts">
  import { onMounted } from 'vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import type { QuizProblem, QuizProblemSet } from '@product/types/api'
  import type { useQuizProblemSets } from '../composables/useQuizProblemSets'
  import QuizProblemEditor from './QuizProblemEditor.vue'
  import QuizSetList from './QuizSetList.vue'

  const props = defineProps<{ store: ReturnType<typeof useQuizProblemSets> }>()
  const emit = defineEmits<{ load: [problem: QuizProblem] }>()
  const store = props.store

  onMounted(store.refresh)

  const confirmDiscard = async () =>
    !store.dirty.value || (await dialog.confirm({
      tone: 'warning',
      title: '保存していない変更を破棄しますか?',
      confirmLabel: '破棄する',
    }))

  const createSet = async () => {
    if (await confirmDiscard()) store.create()
  }
  const openSet = async (set: QuizProblemSet) => {
    if (store.draft.value?.id === set.id) return
    if (await confirmDiscard()) store.open(set)
  }
  const removeSet = async (set: QuizProblemSet) => {
    const confirmed = await dialog.confirmDelete({
      title: `「${set.name}」を削除しますか?`,
      text: `この問題セット(${set.problems.length}問)を削除します。元に戻せません。`,
      confirmLabel: '削除',
    })
    if (confirmed) await store.remove(set.id)
  }
</script>
