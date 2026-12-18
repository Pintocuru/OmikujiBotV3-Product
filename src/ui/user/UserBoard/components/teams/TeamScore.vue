<!-- products/src/ui/user/UserBoard/components/teams/TeamScore.vue -->
<!-- チームの得点 (チーム色ごとの大きな得点を、横に並べるスコアボード) -->
<template>
  <div class="flex gap-2 rounded-2xl p-2 shadow-xl" :style="boardRootStyle(settings)">
    <div
      v-for="bar in bars"
      :key="bar.team"
      class="flex min-w-0 flex-1 flex-col items-center gap-1 overflow-hidden rounded-xl px-2 py-3 transition-all"
      :class="{ 'ring-4 ring-offset-2': isTop(bar) }"
      :style="{
        backgroundColor: teamColor(bar.team),
        color: teamContentColor(bar.team),
        '--tw-ring-color': 'var(--rk-accent)',
        '--tw-ring-offset-color': 'var(--rk-bg)',
        ...(isWinner(bar.team) ? winnerRingStyle() : {}),
      }"
    >
      <!-- 優勝バッジ: 有無でカードの高さが変わらないよう、常に高さを確保する -->
      <div class="flex h-5 items-center justify-center">
        <WinnerBadge v-if="isWinner(bar.team)" />
      </div>
      <!-- 得点: 桁数に応じて文字サイズを下げ、カードからはみ出さない -->
      <span
        class="max-w-full leading-none font-bold whitespace-nowrap tabular-nums"
        :class="scoreFontClass(formatScore(bar.totalScore))"
      >
        {{ formatScore(bar.totalScore) }}
      </span>
      <!-- 人数 -->
      <span class="text-sm opacity-80">{{ bar.memberCount }}人</span>
      <!-- メンバーのアイコン (得点の高い順、最大 8 人 + 残り人数): メンバーがいなくても高さを確保する -->
      <div class="flex h-7 max-w-full items-center justify-center overflow-hidden">
        <div class="flex -space-x-2">
          <span
            v-for="member in avatars(bar).shown"
            :key="member.userId"
            class="inline-flex rounded-full ring-2"
            :style="{ '--tw-ring-color': teamColor(bar.team) }"
          >
            <UserAvatar :user="member" :size="24" />
          </span>
          <span
            v-if="avatars(bar).rest > 0"
            class="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1 text-xs font-bold ring-2"
            :style="{
              '--tw-ring-color': teamColor(bar.team),
              backgroundColor: teamContentColor(bar.team),
              color: teamColor(bar.team),
            }"
          >
            +{{ avatars(bar).rest }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@/types/ui/user'
  import type { DaisyUIColorType } from '@/types/core'
  import { buildTeamBars, pickAvatarMembers, scoreFontClass, type TeamBar } from '@/ui/user/UserBoard/scripts/boardData'
  import { boardRootStyle, teamColor, teamContentColor, winnerRingStyle } from '@/ui/user/UserBoard/boardStyle'
  import UserAvatar from '@/ui/user/UserBoard/components/UserAvatar.vue'
  import WinnerBadge from '@/ui/user/UserBoard/components/WinnerBadge.vue'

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

  const bars = computed(() =>
    buildTeamBars(props.users, props.teamCount, props.winner?.team ? [props.winner.team] : [], props.teamScores)
  )
  const isWinner = (team: DaisyUIColorType) => props.winner?.team === team
  const formatScore = (score: number) => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })
  const avatars = (bar: TeamBar) => pickAvatarMembers(bar.members)

  // 1位のチーム (得点が 0 以下のときは、だれも強調しない。同点は、すべて強調する)
  const topScore = computed(() => Math.max(...bars.value.map((bar) => bar.totalScore)))
  const isTop = (bar: TeamBar) => topScore.value > 0 && bar.totalScore === topScore.value
</script>
