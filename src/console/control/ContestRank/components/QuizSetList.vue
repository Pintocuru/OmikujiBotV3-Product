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
      <div class="dropdown dropdown-end">
        <button
          type="button"
          class="btn btn-sm btn-ghost text-base-content/75"
          :disabled="store.busy.value"
          tabindex="0"
        >
          <BookOpen class="h-4 w-4" />{{ t('contestRank.quiz.addPreset') }}
        </button>
        <ul
          tabindex="0"
          class="dropdown-content menu z-20 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-md"
        >
          <li v-for="preset in quizProblemSetPresets" :key="preset.id">
            <button type="button" :disabled="store.busy.value" @click="addPreset(preset)">
              <span class="min-w-0 flex-1 truncate">{{ preset.name }}</span>
              <span class="badge badge-sm border-0 bg-base-content/10">{{ preset.problems.length }}</span>
            </button>
          </li>
        </ul>
      </div>
      <button
        type="button"
        class="btn btn-sm btn-ghost btn-square text-base-content/75"
        :title="t('contestRank.quiz.guide')"
        :aria-label="t('contestRank.quiz.guide')"
        @click="guideOpen = true"
      >
        <Sparkles class="h-4 w-4" />
      </button>
      <button
        type="button"
        class="btn btn-sm btn-ghost btn-square text-base-content/75"
        :disabled="store.busy.value"
        :title="t('contestRank.quiz.pasteImport')"
        :aria-label="t('contestRank.quiz.pasteImport')"
        @click="pasteOpen = true"
      >
        <ClipboardPaste class="h-4 w-4" />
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
    <dialog class="modal" :open="pasteOpen">
      <div class="modal-box flex max-w-2xl flex-col gap-3">
        <h3 class="text-base font-bold">{{ t('contestRank.quiz.pasteTitle') }}</h3>
        <p class="text-xs opacity-70">{{ t('contestRank.quiz.pasteHint') }}</p>
        <textarea
          v-model="pasteText"
          class="textarea textarea-bordered h-56 w-full font-mono text-xs"
          :placeholder="pastePlaceholder"
        />
        <p v-if="pastePreview" class="text-sm text-success">{{ pastePreview }}</p>
        <p v-else-if="pasteText.trim()" class="text-sm text-error">{{ pasteError }}</p>
        <div class="modal-action">
          <button type="button" class="btn btn-sm" @click="pasteOpen = false">
            {{ t('contestRank.common.cancel') }}
          </button>
          <button
            type="button"
            class="btn btn-sm btn-primary"
            :disabled="store.busy.value || !pastePreview"
            @click="applyPaste"
          >
            {{ t('contestRank.quiz.pasteApply') }}
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop" @click="pasteOpen = false"><button>close</button></form>
    </dialog>
    <dialog class="modal" :open="guideOpen">
      <div class="modal-box flex max-w-2xl flex-col gap-3">
        <h3 class="text-base font-bold">{{ t('contestRank.quiz.guideTitle') }}</h3>
        <ol class="flex flex-col gap-1 text-sm">
          <li>{{ t('contestRank.quiz.guideStep1') }}</li>
          <li>{{ t('contestRank.quiz.guideStep2') }}</li>
          <li>{{ t('contestRank.quiz.guideStep3') }}</li>
        </ol>
        <div class="flex items-center gap-2">
          <span class="mr-auto text-sm font-bold">{{ t('contestRank.quiz.guidePromptLabel') }}</span>
          <button type="button" class="btn btn-sm btn-ghost" @click="copyPrompt">
            <Copy class="h-4 w-4" />{{ copied ? t('contestRank.quiz.guideCopied') : t('contestRank.quiz.guideCopy') }}
          </button>
        </div>
        <textarea readonly class="textarea textarea-bordered h-48 w-full font-mono text-xs" :value="guidePrompt" />
        <p class="text-xs opacity-70">{{ t('contestRank.quiz.guideNote') }}</p>
        <div class="modal-action">
          <button type="button" class="btn btn-sm" @click="guideOpen = false">
            {{ t('contestRank.common.cancel') }}
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop" @click="guideOpen = false"><button>close</button></form>
    </dialog>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import {
    BookOpen,
    ClipboardPaste,
    Copy,
    Download,
    EllipsisVertical,
    ListChecks,
    Pencil,
    Plus,
    Sparkles,
    Trash2,
  } from '@lucide/vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import { QUIZ_SET_NAME_MAX_LENGTH, type QuizProblemSet } from '@product/types/api'
  import type { useQuizProblemSets } from '../composables/useQuizProblemSets'
  import { parseProblemSetFile, serializeProblemSets } from '../scripts/quizProblemSet'
  import { quizProblemSetPresets } from '../presets/quizProblemSetPresets'

  const { t } = useI18n()
  const props = defineProps<{ store: ReturnType<typeof useQuizProblemSets> }>()
  const emit = defineEmits<{
    create: []
    open: [set: QuizProblemSet]
    remove: [set: QuizProblemSet]
  }>()

  const store = props.store
  const guideOpen = ref(false)
  const copied = ref(false)
  const guidePrompt = [
    '配信で使うクイズの問題セットをJSONで作ってください。',
    'テーマ: 一般常識、20問、4択。正解は備考(note)に「正解: 番号. 答え」の形で入れてください。',
    '出力は次の形式のJSONだけにしてください。説明文は不要です。',
    '{',
    '  "name": "セット名",',
    '  "problems": [',
    '    { "question": "問題文", "choices": ["選択肢1", "選択肢2", "選択肢3", "選択肢4"], "note": "正解: 1. 選択肢1" }',
    '  ]',
    '}',
  ].join('\n')
  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(guidePrompt)
      copied.value = true
      setTimeout(() => (copied.value = false), 2000)
    } catch {
      copied.value = false
    }
  }
  const pasteOpen = ref(false)
  const pasteText = ref('')
  const pastePlaceholder =
    '{\n  "name": "セット名",\n  "problems": [\n    { "question": "問題文", "choices": ["選択肢1", "選択肢2", "選択肢3", "選択肢4"], "note": "正解: 1" }\n  ]\n}'

  const pasteParsed = computed(() => (pasteText.value.trim() ? parseProblemSetFile(pasteText.value) : null))
  const pastePreview = computed(() => {
    const parsed = pasteParsed.value
    if (!parsed?.ok) return ''
    const problems = parsed.problemSets.reduce((sum, set) => sum + set.problems.length, 0)
    return t('contestRank.quiz.pastePreview', { sets: parsed.problemSets.length, problems })
  })
  const pasteError = computed(() => {
    const parsed = pasteParsed.value
    if (!parsed || parsed.ok) return ''
    return parsed.error === 'invalidJson'
      ? t('contestRank.quiz.invalidJson')
      : t('contestRank.quiz.invalidFormat', {
          path: parsed.path || t('contestRank.quiz.wholeFile'),
          message: parsed.message,
        })
  })

  const applyPaste = async () => {
    await props.store.importText(pasteText.value)
    if (!props.store.error.value) {
      pasteOpen.value = false
      pasteText.value = ''
    }
  }

  const addPreset = async (preset: QuizProblemSet) => {
    await props.store.importText(serializeProblemSets([preset]))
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
</script>
