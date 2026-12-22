<!-- products/src/console/control/ContestRank/components/RankListEditor.vue -->
<!-- ランクの追加・プリセット・Key 設定を行う編集パネル -->
<template>
  <section class="flex flex-col gap-3 rounded-box border border-base-300 p-3">
    <p class="text-sm font-bold">{{ t('contestRank.rankList.edit') }}</p>
    <div class="flex flex-wrap items-center gap-2">
      <select
        class="select select-sm w-44"
        :value="''"
        :disabled="busy"
        :aria-label="t('contestRank.rankEditor.preset')"
        @change="onPresetChange"
      >
        <option value="" disabled>{{ t('contestRank.rankEditor.choosePreset') }}</option>
        <option v-for="preset in presets" :key="preset.id" :value="preset.id">{{ preset.name }}</option>
      </select>
      <button type="button" class="btn btn-sm btn-ghost bg-base-100" :disabled="busy" @click="emit('options')">
        <Settings class="h-4 w-4" />{{ t('contestRank.rankEditor.changeKey') }}
      </button>
    </div>
    <div class="flex flex-col gap-1">
      <div class="flex items-center gap-2">
        <input
          v-model="newName"
          type="text"
          :maxlength="RANK_NAME_MAX_LENGTH"
          :placeholder="t('contestRank.rankEditor.rankName')"
          :aria-label="t('contestRank.rankEditor.rankName')"
          class="input input-sm w-56"
          :disabled="busy"
          @keydown.enter="onEnter($event, add)"
        />
        <button class="btn btn-sm btn-neutral" :disabled="!canAdd" @click="add">
          <Plus class="h-4 w-4" />{{ t('contestRank.rankEditor.add') }}
        </button>
      </div>
      <p v-if="addError" class="text-xs text-error">{{ addError }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { Plus, Settings } from '@lucide/vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { RANK_NAME_MAX_LENGTH, validateRankName, type RankDefinition } from '../scripts/contestRank'
  import { rankNameErrorText } from '../scripts/validationMessages'

  const { t } = useI18n()
  const props = defineProps<{
    ranks: readonly RankDefinition[]
    presets: readonly { id: string; name: string }[]
    busy: boolean
  }>()
  const emit = defineEmits<{
    add: [name: string]
    options: []
    applyPreset: [id: string]
  }>()

  const newName = ref('')
  const trimmedName = computed(() => newName.value.trim())
  const nameError = computed(() => (trimmedName.value === '' ? null : validateRankName(trimmedName.value, props.ranks)))
  const canAdd = computed(() => !props.busy && trimmedName.value !== '' && nameError.value === null)
  const addError = computed(() => (nameError.value ? rankNameErrorText(t, nameError.value) : ''))

  const onPresetChange = (event: Event) => {
    const select = event.target as HTMLSelectElement
    if (select.value) emit('applyPreset', select.value)
    select.value = ''
  }

  const add = () => {
    if (!canAdd.value) return
    emit('add', trimmedName.value)
    newName.value = ''
  }
</script>
