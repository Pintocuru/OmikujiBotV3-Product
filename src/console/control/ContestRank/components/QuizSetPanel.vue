<!-- products/src/console/control/ContestRank/components/QuizSetPanel.vue -->
<!-- 問題セット管理: 一覧と編集画面を組み立てる -->
<template>
  <div class="flex flex-col gap-3">
    <QuizSetList :store="store" @create="createSet" @open="openSet" @remove="removeSet" />
    <QuizProblemEditor :store="store" @load="emit('load', $event)" />
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { onMounted } from 'vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import type { QuizProblem, QuizProblemSet } from '@product/types/api'
  import type { useQuizProblemSets } from '../composables/useQuizProblemSets'
  import QuizProblemEditor from './QuizProblemEditor.vue'
  import QuizSetList from './QuizSetList.vue'

  const { t } = useI18n()
  const props = defineProps<{ store: ReturnType<typeof useQuizProblemSets> }>()
  const emit = defineEmits<{ load: [problem: QuizProblem] }>()
  const store = props.store

  onMounted(store.refresh)

  const confirmDiscard = async () =>
    !store.dirty.value ||
    (await dialog.confirm({
      tone: 'warning',
      title: t('contestRank.quiz.discardTitle'),
      confirmLabel: t('contestRank.quiz.discard'),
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
      title: t('contestRank.quiz.deleteSetTitle', { name: set.name }),
      text: t('contestRank.quiz.deleteSetText', { count: set.problems.length }),
      confirmLabel: t('contestRank.common.delete'),
    })
    if (confirmed) await store.remove(set.id)
  }
</script>
