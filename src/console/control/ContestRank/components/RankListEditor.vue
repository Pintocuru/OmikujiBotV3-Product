<!-- ランクの追加・プリセット・Key 設定を行う編集パネル -->
<template>
  <section class="flex flex-col gap-3 rounded-box border border-base-300 p-3">
    <p class="text-sm font-bold">編集</p>
    <div class="flex flex-wrap items-center gap-2">
      <select class="select select-sm w-44" :value="''" :disabled="busy" aria-label="プリセット" @change="onPresetChange">
        <option value="" disabled>プリセットを選ぶ</option>
        <option v-for="preset in presets" :key="preset.id" :value="preset.id">{{ preset.name }}</option>
      </select>
      <button type="button" class="btn btn-sm btn-ghost bg-base-100" @click="emit('options')">
        <Settings class="h-4 w-4" />ランク Key を変更
      </button>
    </div>
    <div class="flex flex-col gap-1">
      <div class="flex items-center gap-2">
        <input v-model="newName" type="text" :maxlength="RANK_NAME_MAX_LENGTH" placeholder="ランク名" aria-label="ランク名"
          class="input input-sm w-56" @keydown.enter="onEnter($event, add)" />
        <button class="btn btn-sm btn-neutral" :disabled="!canAdd" @click="add">
          <Plus class="h-4 w-4" />ランクを追加
        </button>
      </div>
      <p v-if="addError" class="text-xs text-error">{{ addError }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { Plus, Settings } from '@lucide/vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { RANK_NAME_MAX_LENGTH, validateRankName, type RankDefinition } from '../scripts/contestRank'
  import { rankNameErrorText } from '../scripts/validationMessages'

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
  const canAdd = computed(() => trimmedName.value !== '' && nameError.value === null)
  const addError = computed(() => (nameError.value ? rankNameErrorText(nameError.value) : ''))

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
