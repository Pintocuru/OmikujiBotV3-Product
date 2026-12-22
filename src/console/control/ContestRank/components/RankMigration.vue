<!-- products/src/console/control/ContestRank/components/RankMigration.vue -->
<!-- ランク移行: 移動方向・段数・移行対象のランク・回答条件を選び、移行する / 直前の移行を戻す -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <h2 class="flex items-center gap-2 font-bold"><ArrowLeftRight class="h-4 w-4" />ランク移行</h2>

    <p v-if="ranks.length === 0" class="text-sm opacity-60">移行できるランクがありません</p>
    <template v-else>
      <RankMigrationOptions :ranks="ranks" :counts="counts" @change="options = $event" />

      <div class="flex flex-wrap items-center gap-3">
        <p class="text-sm">
          <span v-if="selected.size === 0" class="opacity-60">移行するランクを選んでください</span>
          <template v-else>
            選んだ {{ selected.size }} ランクの人を、{{ direction === 'left' ? '左' : '右' }}へ {{ options.steps }} 段階
            <span class="tabular-nums">(対象 {{ plan.matched }} 人 / ランクが変わる人 {{ plan.moves.length }} 人)</span>
          </template>
        </p>
        <div class="ml-auto flex items-center gap-2">
          <button class="btn btn-sm btn-ghost bg-base-100" :disabled="busy || undoCount === 0" @click="emit('undo')">
            <Undo2 class="h-4 w-4" />
            {{ undoCount > 0 ? `戻す(${undoCount}人)` : '戻す' }}
          </button>
          <button class="btn btn-sm btn-primary" :disabled="busy || selected.size === 0" @click="run">移行する</button>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { ArrowLeftRight, Undo2 } from '@lucide/vue'
  import {
    planMigration,
    type ContestRankSettings,
    type MigrationOptions,
  } from '../scripts/contestRank'
  import type { UserListItemType } from '@/types/api'
  import RankMigrationOptions from './RankMigrationOptions.vue'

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

  const selectAllRanks = () => {
    selectedRanks.value = ranks.value.map((rank) => rank.name)
  }

  const answerLabel = (condition: AnswerCondition) => (condition === 'none' ? '無回答' : `回答${condition}`)

  const run = () => emit('migrate', options.value)
</script>
