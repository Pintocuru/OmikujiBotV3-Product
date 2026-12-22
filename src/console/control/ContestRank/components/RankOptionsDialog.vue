<!-- products/src/console/control/ContestRank/components/RankOptionsDialog.vue -->
<!-- ランクのオプション: ランクを入れるタグの Key (回答 Key は、回答のオプションで設定する) -->
<template>
  <ModalDialog ref="modal" :title="t('contestRank.rankOptions.title')" size="lg">
    <p class="my-2 text-xs opacity-60">{{ t('contestRank.answerOptions.keyHint') }}</p>
    <label class="flex flex-col gap-1">
      <span class="text-sm opacity-70">{{ t('contestRank.rankOptions.key') }}</span>
      <input
        v-model="draft"
        type="text"
        :maxlength="TAG_KEY_MAX_LENGTH"
        class="input input-sm w-52"
        :class="{ 'input-error': error }"
        @change="commit"
        @keydown.enter="onEnter($event, commit)"
      />
      <span v-if="error" class="text-xs text-error">{{ tagKeyErrorText(t, error) }}</span>
    </label>
    <template #actions>
      <button type="button" class="btn btn-sm" @click="modal?.close()">{{ t('contestRank.common.close') }}</button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref, watch } from 'vue'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { TAG_KEY_MAX_LENGTH, validateTagKey, type ContestRankSettings } from '../scripts/contestRank'
  import { tagKeyErrorText } from '../scripts/validationMessages'

  const { t } = useI18n()
  const props = defineProps<{
    settings: Pick<ContestRankSettings, 'rankKey' | 'answerKey'>
  }>()
  const emit = defineEmits<{ 'update:rankKey': [key: string] }>()

  // 入力中の値(正しい値になったときだけ、設定に反映する)
  const draft = ref(props.settings.rankKey)
  watch(
    () => props.settings.rankKey,
    (key) => (draft.value = key)
  )

  const error = computed(() => validateTagKey(draft.value.trim(), props.settings.answerKey))

  const commit = () => {
    const key = draft.value.trim()
    if (validateTagKey(key, props.settings.answerKey) === null) emit('update:rankKey', key)
    else draft.value = props.settings.rankKey
  }

  const modal = ref<InstanceType<typeof ModalDialog> | null>(null)
  // 開くたびに、入力欄を今の設定に戻す
  const open = () => {
    draft.value = props.settings.rankKey
    modal.value?.open()
  }
  defineExpose({ open })
</script>
