<!-- products/src/console/control/ContestRank/components/AnswerOptionsDialog.vue -->
<!-- 回答のオプション: 回答を入れるタグの Key、回答できない人の表示 -->
<template>
  <ModalDialog ref="modal" :title="t('contestRank.answerOptions.title')" size="lg">
    <div class="flex flex-col gap-4">
      <label class="flex flex-col gap-1">
        <span class="text-sm opacity-70">{{ t('contestRank.answerOptions.key') }}</span>
        <input
          v-model="draft"
          type="text"
          :maxlength="TAG_KEY_MAX_LENGTH"
          class="input input-sm w-52"
          :class="{ 'input-error': error }"
          @keydown.enter="onEnter($event, apply)"
        />
        <span v-if="error" class="text-xs text-error">{{ tagKeyErrorText(t, error) }}</span>
        <span class="text-xs opacity-60">{{ t('contestRank.answerOptions.keyHint') }}</span>
      </label>
      <label class="flex cursor-pointer items-start gap-2">
        <input type="checkbox" class="toggle toggle-sm toggle-primary mt-0.5" v-model="showUnanswerableDraft" />
        <span class="flex flex-col">
          <span class="text-sm">{{ t('contestRank.answerOptions.showUnanswerable') }}</span>
          <span class="text-xs opacity-60">{{ t('contestRank.answerOptions.showUnanswerableHint') }}</span>
        </span>
      </label>
    </div>
    <template #actions>
      <button type="button" class="btn btn-sm" @click="cancel">{{ t('contestRank.common.cancel') }}</button>
      <button type="button" class="btn btn-sm btn-primary" :disabled="!!error || !changed" @click="apply">
        {{ t('contestRank.common.apply') }}
      </button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { TAG_KEY_MAX_LENGTH, validateTagKey, type ContestRankSettings } from '../scripts/contestRank'
  import { tagKeyErrorText } from '../scripts/validationMessages'

  const { t } = useI18n()
  const props = defineProps<{
    settings: Pick<ContestRankSettings, 'rankKey' | 'answerKey' | 'showUnanswerable'>
  }>()
  const emit = defineEmits<{
    'update:answerKey': [key: string]
    'update:showUnanswerable': [value: boolean]
  }>()

  // 入力中の値。「適用」を押すまで設定に反映しない(キャンセル・閉じるでは破棄する)
  const draft = ref(props.settings.answerKey)
  const showUnanswerableDraft = ref(props.settings.showUnanswerable)

  const error = computed(() => validateTagKey(draft.value.trim(), props.settings.rankKey))
  const changed = computed(
    () =>
      draft.value.trim() !== props.settings.answerKey || showUnanswerableDraft.value !== props.settings.showUnanswerable
  )

  const apply = () => {
    const key = draft.value.trim()
    if (validateTagKey(key, props.settings.rankKey) !== null) return
    if (key !== props.settings.answerKey) emit('update:answerKey', key)
    if (showUnanswerableDraft.value !== props.settings.showUnanswerable)
      emit('update:showUnanswerable', showUnanswerableDraft.value)
    modal.value?.close()
  }
  const cancel = () => {
    draft.value = props.settings.answerKey
    showUnanswerableDraft.value = props.settings.showUnanswerable
    modal.value?.close()
  }

  const modal = ref<InstanceType<typeof ModalDialog> | null>(null)
  // 開くたびに、入力欄を今の設定に戻す
  const open = () => {
    draft.value = props.settings.answerKey
    showUnanswerableDraft.value = props.settings.showUnanswerable
    modal.value?.open()
  }
  defineExpose({ open })
</script>
