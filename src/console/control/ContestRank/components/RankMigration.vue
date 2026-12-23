<!-- products/src/console/control/ContestRank/components/RankMigration.vue -->
<!-- ランク移行: 移動方向・段数・移行対象のランク・回答条件を選び、移行する / 直前の移行を戻す -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <h2 class="flex items-center gap-2 font-bold">
      <ArrowLeftRight class="h-4 w-4" />{{ t('contestRank.migration.title') }}
    </h2>

    <RankMigrationOptions
      v-show="ranks.length > 0"
      :ranks="ranks"
      :counts="counts"
      :busy="busy"
      @change="options = $event"
    />
    <p v-if="ranks.length === 0" class="text-sm opacity-60">{{ t('contestRank.migration.noRanks') }}</p>
    <template v-else>
      <div class="flex flex-wrap items-center gap-3">
        <p class="text-sm">
          <span v-if="options.sourceRanks.size === 0" class="opacity-60">{{
            t('contestRank.migration.selectRanks')
          }}</span>
          <template v-else>
            {{
              t('contestRank.migration.summary', {
                ranks: options.sourceRanks.size,
                direction: options.direction === 'left' ? t('contestRank.common.left') : t('contestRank.common.right'),
                steps: options.steps,
              })
            }}
            <span class="tabular-nums">{{
              t('contestRank.migration.summaryCount', { matched: plan.matched, moves: plan.moves.length })
            }}</span>
          </template>
        </p>
        <div class="ml-auto flex items-center gap-2">
          <button class="btn btn-sm btn-ghost bg-base-100" :disabled="busy || undoCount === 0" @click="emit('undo')">
            <Undo2 class="h-4 w-4" />
            {{ undoCount > 0 ? t('contestRank.undo.buttonCount', { count: undoCount }) : t('contestRank.undo.button') }}
          </button>
          <button class="btn btn-sm btn-primary" :disabled="busy || options.sourceRanks.size === 0" @click="run">
            {{ t('contestRank.migration.run') }}
          </button>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { ArrowLeftRight, Undo2 } from '@lucide/vue'
  import { planMigration, type ContestRankSettings, type MigrationOptions } from '../scripts/contestRank'
  import type { UserListItemType } from '@/types/api'
  import RankMigrationOptions from './RankMigrationOptions.vue'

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

  const options = ref<MigrationOptions>({
    direction: 'right',
    steps: 1,
    sourceRanks: new Set(),
    answerConditions: new Set(),
  })
  const plan = computed(() => planMigration(props.users, props.settings, options.value))

  const run = () => emit('migrate', options.value)
</script>
