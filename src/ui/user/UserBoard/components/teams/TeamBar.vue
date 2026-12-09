<!-- products/src/ui/user/UserBoard/components/teams/TeamBar.vue -->
<!-- チームの得点の割合 (積み上げ割合バー 1 本 + チーム別の一覧) -->
<template>
  <div class="flex flex-col gap-3 rounded-2xl shadow-xl" :style="boardRootStyle(settings)">
    <!-- 積み上げ割合バー: 区間の幅は割合に比例 (最小幅あり) -->
    <div
      class="flex h-5 w-full gap-0.5 overflow-hidden rounded-lg"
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
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@/types/ui/user'
  import {
    buildTeamBars,
    formatShare,
    SEGMENT_MIN_WIDTH_PERCENT,
    showSegmentScore,
  } from '@/ui/user/UserBoard/scripts/boardData'
  import { useTeamNames } from '@/ui/user/UserBoard/composables/useTeamNames'
  import {
    boardRootStyle,
    mix,
    teamColor,
    teamContentColor,
    winnerRowStyle,
  } from '@/ui/user/UserBoard/parts/boardStyle'
  import { teamIcon } from '@/ui/user/UserBoard/parts/teamIcons'
  import WinnerBadge from '@/ui/user/UserBoard/parts/WinnerBadge.vue'

  const props = withDefaults(
    defineProps<{
      users: UserStatsRecord[]
      settings: UserBoardType
      winner?: WinnerType | null
      teamScores?: TeamScoresType
      teamCount?: number // サーバーのチーム数 (表示チーム数の下限)
    }>(),
    { winner: null, teamScores: () => ({}), teamCount: 0 }
  )

  const { teamName } = useTeamNames()
  const bars = computed(() =>
    buildTeamBars(props.users, props.teamCount, props.winner?.team ? [props.winner.team] : [], props.teamScores)
  )
  const isWinner = (team: UserStatsRecord['team']) => props.winner?.team === team
  const formatScore = (score: number) => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })
</script>
