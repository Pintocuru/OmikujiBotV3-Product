<!-- products/src/console/control/ContestRank/components/RankList.vue -->
<!-- ランクの一覧: 左から順に並べ、人数・回答可能・並び替え・名称変更・削除・追加を行う -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-bold">{{ t('contestRank.ranks.title') }}</h2>
      <div class="flex flex-wrap items-center gap-2">
        <p class="text-sm opacity-70 tabular-nums">
          {{ t('contestRank.ranks.summary', { total: totalUsers, ranked: rankedUsers }) }}
        </p>
        <!-- プリセット(商品ごとのランク一覧)。選ぶと、確認のうえ、今のランク一覧を置き換える -->
        <select
          class="select select-sm w-44"
          :value="''"
          :disabled="busy"
          :aria-label="t('contestRank.ranks.preset')"
          @change="onPresetChange"
        >
          <option value="" disabled>{{ t('contestRank.ranks.preset') }}</option>
          <option v-for="preset in presets" :key="preset.id" :value="preset.id">{{ preset.name }}</option>
        </select>
      </div>
    </div>
    <p class="text-xs opacity-60">{{ t('contestRank.ranks.hint') }}</p>

    <p v-if="ranks.length === 0" class="py-4 text-center text-sm opacity-60">{{ t('contestRank.ranks.empty') }}</p>
    <ul v-else class="flex flex-wrap items-stretch gap-2">
      <li
        v-for="(rank, index) in ranks"
        :key="rank.name"
        class="flex w-44 flex-col gap-2 rounded-box bg-base-100 p-3 shadow-sm"
      >
        <div class="flex items-baseline justify-between gap-2">
          <span class="truncate font-bold" :title="rank.name">{{ rank.name }}</span>
          <span class="badge badge-ghost whitespace-nowrap tabular-nums">
            {{ t('contestRank.ranks.count', { count: counts.get(rank.name) ?? 0 }) }}
          </span>
        </div>
        <label class="label cursor-pointer justify-start gap-2 p-0 text-sm">
          <input
            type="checkbox"
            class="toggle toggle-sm toggle-primary"
            :checked="rank.answerable"
            :disabled="busy"
            @change="emit('setAnswerable', rank.name, ($event.target as HTMLInputElement).checked)"
          />
          {{ t('contestRank.ranks.answerable') }}
        </label>
        <div class="mt-auto flex items-center gap-1">
          <button
            type="button"
            class="btn btn-xs btn-ghost btn-square"
            :disabled="index === 0"
            :aria-label="t('contestRank.ranks.moveLeft')"
            :title="t('contestRank.ranks.moveLeft')"
            @click="emit('move', rank.name, -1)"
          >
            <ChevronLeft class="h-4 w-4" />
          </button>
          <button
            type="button"
            class="btn btn-xs btn-ghost btn-square"
            :disabled="index === ranks.length - 1"
            :aria-label="t('contestRank.ranks.moveRight')"
            :title="t('contestRank.ranks.moveRight')"
            @click="emit('move', rank.name, 1)"
          >
            <ChevronRight class="h-4 w-4" />
          </button>
          <button
            type="button"
            class="btn btn-xs btn-ghost btn-square ml-auto"
            :disabled="busy"
            :aria-label="t('contestRank.ranks.rename')"
            :title="t('contestRank.ranks.rename')"
            @click="emit('rename', rank.name)"
          >
            <Pencil class="h-4 w-4" />
          </button>
          <button
            type="button"
            class="btn btn-xs btn-ghost btn-square text-error"
            :aria-label="t('contestRank.ranks.remove')"
            :title="t('contestRank.ranks.remove')"
            @click="emit('remove', rank.name)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
      </li>
    </ul>

    <!-- ランクの追加(定義だけ登録する。ユーザーには付けない) -->
    <div class="flex flex-col gap-1">
      <div class="flex items-center gap-2">
        <input
          v-model="newName"
          type="text"
          :maxlength="RANK_NAME_MAX_LENGTH"
          :placeholder="t('contestRank.ranks.addPlaceholder')"
          :aria-label="t('contestRank.ranks.addPlaceholder')"
          class="input input-sm w-56"
          @keydown.enter="onEnter($event, add)"
        />
        <button class="btn btn-sm btn-neutral" :disabled="!canAdd" @click="add">
          <Plus class="h-4 w-4" />
          {{ t('contestRank.ranks.add') }}
        </button>
      </div>
      <p v-if="addError" class="text-xs text-error">{{ addError }}</p>
    </div>

    <!-- ランクのリセット(全ユーザーのランクを空にする。リセット前の状態は GameLog に残る) -->
    <div class="flex justify-end">
      <button
        class="btn btn-sm btn-ghost bg-base-100 text-warning"
        :disabled="busy || rankedUsers === 0"
        @click="emit('resetRanks')"
      >
        <RotateCcw class="h-4 w-4" />
        {{ t('contestRank.ranks.reset') }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ChevronLeft, ChevronRight, Pencil, Plus, RotateCcw, Trash2 } from '@lucide/vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { RANK_NAME_MAX_LENGTH, validateRankName, type RankDefinition } from '../scripts/contestRank'
  import { VALIDATION_MESSAGE_KEY } from '../scripts/validationMessages'

  const { t } = useI18n()

  const props = defineProps<{
    ranks: readonly RankDefinition[]
    /** ランクごとの人数 */
    counts: ReadonlyMap<string, number>
    totalUsers: number
    rankedUsers: number
    /** 選べるプリセット */
    presets: readonly { id: string; name: string }[]
    busy: boolean
  }>()
  const emit = defineEmits<{
    add: [name: string]
    rename: [name: string]
    remove: [name: string]
    move: [name: string, delta: -1 | 1]
    setAnswerable: [name: string, answerable: boolean]
    applyPreset: [id: string]
    resetRanks: []
  }>()

  const newName = ref('')
  const trimmedName = computed(() => newName.value.trim())
  const nameError = computed(() => (trimmedName.value === '' ? null : validateRankName(trimmedName.value, props.ranks)))
  const canAdd = computed(() => trimmedName.value !== '' && nameError.value === null)
  const addError = computed(() =>
    nameError.value ? t(VALIDATION_MESSAGE_KEY[nameError.value], { max: RANK_NAME_MAX_LENGTH }) : ''
  )

  const onPresetChange = (event: Event) => {
    const select = event.target as HTMLSelectElement
    if (select.value) emit('applyPreset', select.value)
    select.value = '' // 選んだままにしない(同じプリセットを、もう一度選べるように)
  }

  const add = () => {
    if (!canAdd.value) return
    emit('add', trimmedName.value)
    newName.value = ''
  }
</script>
