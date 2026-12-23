<!-- products/src/console/control/ContestRank/components/RankMigrationOptions.vue -->
<!-- 移行方向・段数・対象ランク・回答条件の入力 -->
<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-end gap-4">
      <div class="flex flex-col gap-1">
        <span class="text-sm opacity-70">{{ t('contestRank.migration.direction') }}</span>
        <div class="join">
          <button
            type="button"
            class="btn btn-sm join-item"
            :class="direction === 'left' ? 'btn-primary' : 'btn-ghost bg-base-100'"
            :disabled="busy"
            :aria-pressed="direction === 'left'"
            @click="direction = 'left'"
          >
            <ChevronLeft class="h-4 w-4" />{{ t('contestRank.common.left') }}
          </button>
          <button
            type="button"
            class="btn btn-sm join-item"
            :class="direction === 'right' ? 'btn-primary' : 'btn-ghost bg-base-100'"
            :disabled="busy"
            :aria-pressed="direction === 'right'"
            @click="direction = 'right'"
          >
            {{ t('contestRank.common.right') }}<ChevronRight class="h-4 w-4" />
          </button>
        </div>
      </div>
      <label class="flex flex-col gap-1">
        <span class="text-sm opacity-70">{{ t('contestRank.migration.steps') }}</span>
        <input
          v-model.number="steps"
          :disabled="busy"
          type="number"
          min="1"
          :max="maxSteps"
          step="1"
          class="input input-sm w-24"
        />
      </label>
      <p class="min-w-0 flex-1 text-xs opacity-60">
        {{ t('contestRank.migration.order', { names: ranks.map((rank) => rank.name).join(' → ') }) }}
      </p>
    </div>

    <fieldset class="flex flex-col gap-2">
      <legend class="mb-1 flex items-center gap-2 text-sm opacity-70">
        {{ t('contestRank.migration.sources') }}
        <button type="button" class="btn btn-xs btn-ghost bg-base-100" :disabled="busy" @click="selectAllRanks">
          <ListChecks class="h-4 w-4" />{{ t('contestRank.migration.selectAll') }}
        </button>
        <button type="button" class="btn btn-xs btn-ghost bg-base-100" :disabled="busy" @click="selectedRanks = []">
          <ListX class="h-4 w-4" />{{ t('contestRank.migration.clearAll') }}
        </button>
      </legend>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="rank in ranks"
          :key="rank.name"
          class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm"
        >
          <input
            v-model="selectedRanks"
            :disabled="busy"
            type="checkbox"
            class="checkbox checkbox-sm"
            :value="rank.name"
          />
          <span class="max-w-40 truncate" :title="rank.name">{{ rank.name }}</span>
          <span class="tabular-nums opacity-60">{{ counts.get(rank.name) ?? 0 }}</span>
        </label>
      </div>
    </fieldset>

    <fieldset class="flex flex-col gap-2">
      <legend class="mb-1 text-sm opacity-70">{{ t('contestRank.migration.conditions') }}</legend>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="condition in ANSWER_CONDITIONS"
          :key="condition"
          class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm"
        >
          <input
            v-model="answerConditions"
            :disabled="busy"
            type="checkbox"
            class="checkbox checkbox-sm"
            :value="condition"
          />
          {{ answerLabel(condition) }}
        </label>
      </div>
      <p class="text-xs opacity-60">{{ t('contestRank.migration.conditionsHint') }}</p>
      <p v-if="blockedRanks.length > 0" class="flex items-start gap-1 text-xs text-warning">
        <TriangleAlert class="mt-0.5 h-3 w-3 shrink-0" />
        <span>{{
          t('contestRank.migration.blocked', { names: blockedRanks.join(t('contestRank.common.listSeparator')) })
        }}</span>
      </p>
    </fieldset>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref, watch } from 'vue'
  import { ChevronLeft, ChevronRight, ListChecks, ListX, TriangleAlert } from '@lucide/vue'
  import {
    ANSWER_CONDITIONS,
    normalizeSteps,
    type AnswerCondition,
    type MigrationDirection,
    type MigrationOptions,
    type RankDefinition,
  } from '../scripts/contestRank'
  import {
    MIGRATION_OPTIONS_STORAGE_KEY,
    parseMigrationOptions,
    serializeMigrationOptions,
  } from '../scripts/contestRankSettings'

  const { t } = useI18n()
  const props = defineProps<{ ranks: readonly RankDefinition[]; counts: ReadonlyMap<string, number>; busy: boolean }>()
  const emit = defineEmits<{ change: [options: MigrationOptions] }>()

  // 選択は localStorage に記憶する(タブ切替・再起動で消えない。対象ランクも含む)
  const stored = (() => {
    try {
      return parseMigrationOptions(localStorage.getItem(MIGRATION_OPTIONS_STORAGE_KEY))
    } catch {
      return parseMigrationOptions(null)
    }
  })()
  const direction = ref<MigrationDirection>(stored.direction)
  const steps = ref(stored.steps)
  const selectedRanks = ref<string[]>(stored.selectedRanks)
  const answerConditions = ref<AnswerCondition[]>(stored.answerConditions)
  watch([direction, steps, selectedRanks, answerConditions], () => {
    try {
      localStorage.setItem(
        MIGRATION_OPTIONS_STORAGE_KEY,
        serializeMigrationOptions({
          direction: direction.value,
          steps: normalizeSteps(steps.value),
          selectedRanks: selectedRanks.value,
          answerConditions: answerConditions.value,
        })
      )
    } catch {
      // 保存できなくても、この画面では使える
    }
  })
  const maxSteps = computed(() => Math.max(1, props.ranks.length - 1))
  const selected = computed(
    () => new Set(selectedRanks.value.filter((name) => props.ranks.some((rank) => rank.name === name)))
  )
  const blockedRanks = computed(() =>
    answerConditions.value.length === 0
      ? []
      : props.ranks.filter((rank) => selected.value.has(rank.name) && !rank.answerable).map((rank) => rank.name)
  )
  const options = computed<MigrationOptions>(() => ({
    direction: direction.value,
    steps: normalizeSteps(steps.value),
    sourceRanks: selected.value,
    answerConditions: new Set(answerConditions.value),
  }))

  watch(options, (value) => emit('change', value), { immediate: true })
  const selectAllRanks = () => {
    selectedRanks.value = props.ranks.map((rank) => rank.name)
  }
  const answerLabel = (condition: AnswerCondition) =>
    condition === 'none' ? t('contestRank.answer.none') : t('contestRank.answer.value', { value: condition })
</script>
