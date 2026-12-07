<!-- products/src/ui/user/UserBoard/components/standard/TeamBar.vue -->
<!-- チームの得点の割合 (積み上げ割合バー 1 本 + チーム別の一覧) -->
<template>
  <div class="flex flex-col gap-3 rounded-2xl p-3 shadow-xl" :style="boardRootStyle(settings)">
    <!-- 積み上げ割合バー: 区間の幅は割合に比例 (最小幅あり) -->
    <div
      class="flex h-10 w-full gap-0.5 overflow-hidden rounded-lg"
      :style="{ backgroundColor: mix('var(--rk-text)', 12) }"
    >
      <div
        v-for="bar in bars"
        :key="bar.team"
        class="flex items-center justify-center overflow-hidden text-lg font-bold transition-[flex-grow] duration-700"
        :style="{
          flexGrow: bar.share,
          flexBasis: 0,
          minWidth: `${SEGMENT_MIN_WIDTH_PERCENT}%`,
          backgroundColor: teamColor(bar.team),
          color: teamContentColor(bar.team),
        }"
      >
        <span v-if="showSegmentScore(bar.share)" class="px-1 whitespace-nowrap">{{ formatScore(bar.totalScore) }}</span>
      </div>
    </div>

    <!-- チーム別の一覧: 優勝バッジの分は、常に幅を確保して行の高さを変えない -->
    <div class="flex flex-col gap-1">
      <div
        v-for="bar in bars"
        :key="bar.team"
        class="flex h-9 items-center gap-2 rounded-lg px-2"
        :style="isWinner(bar.team) ? winnerRowStyle() : {}"
      >
        <span
          class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
          :style="{ backgroundColor: teamColor(bar.team), color: teamContentColor(bar.team) }"
        >
          <component :is="teamIcon(bar.team)" class="h-4 w-4" aria-hidden="true" />
        </span>
        <span class="min-w-0 grow truncate font-bold" :style="{ color: 'var(--rk-name)' }">{{
          teamName(bar.team)
        }}</span>
        <span class="shrink-0 text-lg font-bold whitespace-nowrap tabular-nums">{{ formatScore(bar.totalScore) }}</span>
        <span class="w-16 shrink-0 text-right text-sm tabular-nums">{{ formatShare(bar.share) }}</span>
        <span class="w-12 shrink-0 text-right text-sm tabular-nums">{{ bar.memberCount }}人</span>
        <span class="flex w-16 shrink-0 justify-end">
          <WinnerBadge v-if="isWinner(bar.team)" />
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@product/types/ui'
  import { buildTeamBars, formatShare, SEGMENT_MIN_WIDTH_PERCENT, showSegmentScore } from '../../scripts/boardData'
  import { useTeamNames } from '../../composables/useTeamNames'
  import { boardRootStyle, mix, teamColor, teamContentColor, winnerRowStyle } from '../../parts/boardStyle'
  import { teamIcon } from '../../parts/teamIcons'
  import WinnerBadge from '../../parts/WinnerBadge.vue'

  const props = withDefaults(
    defineProps<{
      users: UserStatsRecord[]
      settings: UserBoardType
      winner?: WinnerType | null
      teamScores?: TeamScoresType
    }>(),
    { winner: null, teamScores: () => ({}) }
  )

  const { teamName } = useTeamNames()
  const bars = computed(() =>
    buildTeamBars(
      props.users,
      props.settings.teamCount,
      props.winner?.team ? [props.winner.team] : [],
      props.teamScores
    )
  )
  const isWinner = (team: UserStatsRecord['team']) => props.winner?.team === team
  const formatScore = (score: number) => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })
</script>
