<!-- products/src/console/control/ContestRank/components/RankOptionsDialog.vue -->
<!-- オプション: タグの Key(ランク Key・回答 Key)の設定 -->
<template>
  <ModalDialog ref="modal" title="オプション" size="lg">
    <p class="my-2 text-xs opacity-60">ユーザーのタグの Key です。変更しても、すでに付いているタグは移し替えません</p>
    <div class="flex flex-wrap items-start gap-4">
      <label class="flex flex-col gap-1">
        <span class="text-sm opacity-70">ランク Key</span>
        <input
          v-model="rankDraft"
          type="text"
          :maxlength="TAG_KEY_MAX_LENGTH"
          class="input input-sm w-52"
          :class="{ 'input-error': rankError }"
          @change="commitRankKey"
          @keydown.enter="onEnter($event, commitRankKey)"
        />
        <span v-if="rankError" class="text-xs text-error">{{ tagKeyErrorText(rankError) }}</span>
      </label>
      <label class="flex flex-col gap-1">
        <span class="text-sm opacity-70">回答 Key</span>
        <input
          v-model="answerDraft"
          type="text"
          :maxlength="TAG_KEY_MAX_LENGTH"
          class="input input-sm w-52"
          :class="{ 'input-error': answerError }"
          @change="commitAnswerKey"
          @keydown.enter="onEnter($event, commitAnswerKey)"
        />
        <span v-if="answerError" class="text-xs text-error">{{ tagKeyErrorText(answerError) }}</span>
      </label>
    </div>
    <template #actions>
      <button type="button" class="btn btn-sm" @click="modal?.close()">閉じる</button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { TAG_KEY_MAX_LENGTH, validateTagKey, type ContestRankSettings } from '../scripts/contestRank'
  import { tagKeyErrorText } from '../scripts/validationMessages'

  const props = defineProps<{
    settings: Pick<ContestRankSettings, 'rankKey' | 'answerKey'>
  }>()
  const emit = defineEmits<{
    'update:rankKey': [key: string]
    'update:answerKey': [key: string]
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

  const modal = ref<InstanceType<typeof ModalDialog> | null>(null)
  // 開くたびに、入力欄を今の設定に戻す
  const open = () => {
    rankDraft.value = props.settings.rankKey
    answerDraft.value = props.settings.answerKey
    modal.value?.open()
  }
  defineExpose({ open })
</script>
