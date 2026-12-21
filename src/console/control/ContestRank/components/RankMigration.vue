<!-- products/src/console/control/ContestRank/components/RankMigration.vue -->
<!-- ランク移行: 移動方向・段数・移行対象のランク・回答条件を選び、移行する / 直前の移行を戻す -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <h2 class="font-bold">{{ t('contestRank.migrate.title') }}</h2>

    <p v-if="ranks.length === 0" class="text-sm opacity-60">{{ t('contestRank.migrate.noRanks') }}</p>
    <template v-else>
      <div class="flex flex-wrap items-end gap-4">
        <div class="flex flex-col gap-1">
          <span class="text-sm opacity-70">{{ t('contestRank.migrate.direction') }}</span>
          <div class="join">
            <button
              type="button"
              class="btn btn-sm join-item"
              :class="direction === 'left' ? 'btn-primary' : 'btn-ghost bg-base-100'"
              :aria-pressed="direction === 'left'"
              @click="direction = 'left'"
            >
              <ChevronLeft class="h-4 w-4" />
              {{ t('contestRank.migrate.left') }}
            </button>
            <button
              type="button"
              class="btn btn-sm join-item"
              :class="direction === 'right' ? 'btn-primary' : 'btn-ghost bg-base-100'"
              :aria-pressed="direction === 'right'"
              @click="direction = 'right'"
            >
              {{ t('contestRank.migrate.right') }}
              <ChevronRight class="h-4 w-4" />
            </button>
          </div>
        </div>
        <label class="flex flex-col gap-1">
          <span class="text-sm opacity-70">{{ t('contestRank.migrate.steps') }}</span>
          <input v-model.number="steps" type="number" min="1" :max="maxSteps" step="1" class="input input-sm w-24" />
        </label>
      </div>

      <!-- 移行対象(ランク単位) -->
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-1 flex items-center gap-2 text-sm opacity-70">
          {{ t('contestRank.migrate.sourceRanks') }}
          <button type="button" class="btn btn-xs btn-ghost" @click="selectAllRanks">
            {{ t('contestRank.migrate.selectAll') }}
          </button>
          <button type="button" class="btn btn-xs btn-ghost" @click="selectedRanks = []">
            {{ t('contestRank.migrate.clearAll') }}
          </button>
        </legend>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="rank in ranks"
            :key="rank.name"
            class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm"
          >
            <input v-model="selectedRanks" type="checkbox" class="checkbox checkbox-sm" :value="rank.name" />
            <span class="max-w-40 truncate" :title="rank.name">{{ rank.name }}</span>
            <span class="tabular-nums opacity-60">{{ counts.get(rank.name) ?? 0 }}</span>
          </label>
        </div>
      </fieldset>

      <!-- 回答条件(使わなければ、回答では絞り込まない) -->
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-1 text-sm opacity-70">{{ t('contestRank.migrate.answerConditions') }}</legend>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="condition in ANSWER_CONDITIONS"
            :key="condition"
            class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm"
          >
            <input v-model="answerConditions" type="checkbox" class="checkbox checkbox-sm" :value="condition" />
            {{ answerLabel(condition) }}
          </label>
        </div>
        <p class="text-xs opacity-60">{{ t('contestRank.migrate.answerHint') }}</p>
      </fieldset>

      <div class="flex flex-wrap items-center gap-3">
        <p class="text-sm tabular-nums">
          {{ t('contestRank.migrate.summary', { matched: plan.matched, moved: plan.moves.length }) }}
        </p>
        <div class="ml-auto flex items-center gap-2">
          <button class="btn btn-sm btn-ghost bg-base-100" :disabled="busy || undoCount === 0" @click="emit('undo')">
            <Undo2 class="h-4 w-4" />
            {{
              undoCount > 0 ? t('contestRank.migrate.undoCount', { count: undoCount }) : t('contestRank.migrate.undo')
            }}
          </button>
          <button class="btn btn-sm btn-primary" :disabled="busy || selected.size === 0" @click="run">
            {{ t('contestRank.migrate.run') }}
          </button>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ChevronLeft, ChevronRight, Undo2 } from '@lucide/vue'
  import {
    ANSWER_CONDITIONS,
    normalizeSteps,
    planMigration,
    type AnswerCondition,
    type ContestRankSettings,
    type MigrationDirection,
    type MigrationOptions,
  } from '../scripts/contestRank'
  import type { UserListItemType } from '@/types/api'

  const { t } = useI18n()

  const props = defineProps<{
    settings: ContestRankSettings
    users: readonly UserListItemType[]
    counts: ReadonlyMap<string, number>
    /** 戻せる人数(0 は戻せない) */
    undoCount: number
    busy: boolean
  }>()
  const emit = defineEmits<{
    migrate: [options: MigrationOptions]
    undo: []
  }>()

  const ranks = computed(() => props.settings.ranks)

  const direction = ref<MigrationDirection>('right')
  const steps = ref(1)
  const selectedRanks = ref<string[]>([])
  const answerConditions = ref<AnswerCondition[]>([])

  const maxSteps = computed(() => Math.max(1, ranks.value.length - 1))
  // 削除・名称変更されたランクは、選択から外す
  const selected = computed(
    () => new Set(selectedRanks.value.filter((name) => ranks.value.some((r) => r.name === name)))
  )

  const options = computed<MigrationOptions>(() => ({
    direction: direction.value,
    steps: normalizeSteps(steps.value),
    sourceRanks: selected.value,
    answerConditions: new Set(answerConditions.value),
  }))
  const plan = computed(() => planMigration(props.users, props.settings, options.value))

  const selectAllRanks = () => {
    selectedRanks.value = ranks.value.map((rank) => rank.name)
  }

  const answerLabel = (condition: AnswerCondition) =>
    condition === 'none' ? t('contestRank.migrate.none') : t('contestRank.migrate.answer', { value: condition })

  const run = () => emit('migrate', options.value)
</script>
