<!-- 問題セット一覧・作成・JSON 入出力 -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="mr-auto flex items-center gap-2 font-bold"><ListChecks class="h-4 w-4" />問題セット</h2>
      <button type="button" class="btn btn-sm btn-primary" :disabled="store.busy.value" @click="emit('create')">
        <Plus class="h-4 w-4" />新規
      </button>
      <button type="button" class="btn btn-sm" :disabled="store.busy.value" @click="fileInput?.click()">
        <Upload class="h-4 w-4" />インポート
      </button>
      <button type="button" class="btn btn-sm" :disabled="store.busy.value || store.problemSets.value.length === 0" @click="download(store.problemSets.value, 'quiz-problem-sets')">
        <Download class="h-4 w-4" />すべてエクスポート
      </button>
      <input ref="fileInput" type="file" accept=".json,application/json" class="hidden" @change="onFile" />
    </div>
    <ErrorAlert v-if="store.error.value">{{ store.error.value }}</ErrorAlert>
    <p v-else-if="store.message.value" class="text-sm text-success">{{ store.message.value }}</p>
    <p v-if="store.problemSets.value.length === 0" class="py-2 text-center text-sm opacity-60">保存した問題セットはありません</p>
    <ul v-else class="grid grid-cols-2 gap-1">
      <li v-for="set in store.problemSets.value" :key="set.id" class="flex min-w-0 items-center gap-1 rounded-box bg-base-100 p-1">
        <button type="button" class="btn btn-sm btn-ghost min-w-0 flex-1 justify-start gap-1 px-2"
          :class="{ 'btn-active': store.draft.value?.id === set.id }" :disabled="store.busy.value" @click="emit('open', set)">
          <span class="min-w-0 flex-1 truncate text-left">{{ set.name }}</span>
          <span class="badge badge-ghost badge-sm shrink-0 tabular-nums">{{ set.problems.length }}問</span>
        </button>
        <div class="dropdown dropdown-end">
          <button type="button" class="btn btn-sm btn-ghost btn-square" :disabled="store.busy.value"
            :aria-label="`「${set.name}」のメニュー`" title="メニュー" tabindex="0">
            <EllipsisVertical class="h-4 w-4" />
          </button>
          <ul tabindex="0" class="dropdown-content menu z-20 w-52 rounded-box bg-base-100 p-2 shadow">
            <template v-if="store.draft.value?.id === set.id">
              <li class="menu-title px-2 py-1"><span>問題セット名</span></li>
              <li class="px-1"><input v-model="store.draft.value.name" type="text" class="input input-sm w-full"
                aria-label="問題セット名" placeholder="問題セット名" :maxlength="QUIZ_SET_NAME_MAX_LENGTH" /></li>
            </template>
            <li><button type="button" :disabled="store.busy.value" title="エクスポート" aria-label="エクスポート"
              @click="download([set], `quiz-${set.id}`)"><Download class="h-4 w-4" /><span>エクスポート</span></button></li>
            <li><button type="button" class="text-error" :disabled="store.busy.value" title="削除" aria-label="削除"
              @click="emit('remove', set)"><Trash2 class="h-4 w-4" /><span>削除</span></button></li>
          </ul>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { Download, EllipsisVertical, ListChecks, Plus, Trash2, Upload } from '@lucide/vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import { QUIZ_SET_NAME_MAX_LENGTH, type QuizProblemSet } from '@product/types/api'
  import type { useQuizProblemSets } from '../composables/useQuizProblemSets'
  import { serializeProblemSets } from '../scripts/quizProblemSet'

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
