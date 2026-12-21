<!-- products/src/console/control/ContestRank/components/RankKeysPanel.vue -->
<!-- タグの Key(ランク Key・回答 Key)の設定と、回答タグのリセット -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <h2 class="font-bold">{{ t('contestRank.keys.title') }}</h2>
    <p class="text-xs opacity-60">{{ t('contestRank.keys.hint') }}</p>

    <div class="flex flex-wrap items-start gap-4">
      <label class="flex flex-col gap-1">
        <span class="text-sm opacity-70">{{ t('contestRank.keys.rankKey') }}</span>
        <input
          v-model="rankDraft"
          type="text"
          :maxlength="TAG_KEY_MAX_LENGTH"
          class="input input-sm w-52"
          :class="{ 'input-error': rankError }"
          @change="commitRankKey"
          @keydown.enter="onEnter($event, commitRankKey)"
        />
        <span v-if="rankError" class="text-xs text-error">{{ errorText(rankError) }}</span>
      </label>
      <label class="flex flex-col gap-1">
        <span class="text-sm opacity-70">{{ t('contestRank.keys.answerKey') }}</span>
        <input
          v-model="answerDraft"
          type="text"
          :maxlength="TAG_KEY_MAX_LENGTH"
          class="input input-sm w-52"
          :class="{ 'input-error': answerError }"
          @change="commitAnswerKey"
          @keydown.enter="onEnter($event, commitAnswerKey)"
        />
        <span v-if="answerError" class="text-xs text-error">{{ errorText(answerError) }}</span>
      </label>
    </div>

    <div class="divider my-0" />

    <h2 class="font-bold">{{ t('contestRank.answer.title') }}</h2>
    <p class="text-xs opacity-60">{{ t('contestRank.answer.hint') }}</p>
    <div class="flex flex-wrap items-center gap-3">
      <p class="text-sm tabular-nums">{{ t('contestRank.answer.answeredCount', { count: answeredCount }) }}</p>
      <button
        class="btn btn-sm btn-ghost bg-base-100 ml-auto text-warning"
        :disabled="busy || answeredCount === 0"
        @click="emit('resetAnswers')"
      >
        <RotateCcw class="h-4 w-4" />
        {{ t('contestRank.answer.reset') }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { RotateCcw } from '@lucide/vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { TAG_KEY_MAX_LENGTH, validateTagKey, type ContestRankSettings, type KeyError } from '../scripts/contestRank'
  import { VALIDATION_MESSAGE_KEY } from '../scripts/validationMessages'

  const { t } = useI18n()

  const props = defineProps<{
    settings: Pick<ContestRankSettings, 'rankKey' | 'answerKey'>
    /** 回答 Key に値を持つユーザーの数 */
    answeredCount: number
    busy: boolean
  }>()
  const emit = defineEmits<{
    'update:rankKey': [key: string]
    'update:answerKey': [key: string]
    resetAnswers: []
  }>()

  // 入力中の値(正しい値になったときだけ、設定に反映する)
  const rankDraft = ref(props.settings.rankKey)
  const answerDraft = ref(props.settings.answerKey)
  watch(
    () => props.settings.rankKey,
    (key) => (rankDraft.value = key)
  )
  watch(
    () => props.settings.answerKey,
    (key) => (answerDraft.value = key)
  )

  const rankError = computed(() => validateTagKey(rankDraft.value.trim(), props.settings.answerKey))
  const answerError = computed(() => validateTagKey(answerDraft.value.trim(), props.settings.rankKey))
  const errorText = (code: KeyError) => t(VALIDATION_MESSAGE_KEY[code], { max: TAG_KEY_MAX_LENGTH })

  const commitRankKey = () => {
    const key = rankDraft.value.trim()
    if (validateTagKey(key, props.settings.answerKey) === null) emit('update:rankKey', key)
    else rankDraft.value = props.settings.rankKey
  }
  const commitAnswerKey = () => {
    const key = answerDraft.value.trim()
    if (validateTagKey(key, props.settings.rankKey) === null) emit('update:answerKey', key)
    else answerDraft.value = props.settings.answerKey
  }
</script>
