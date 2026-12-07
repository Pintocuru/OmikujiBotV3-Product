<!-- products/src/ui/user/UserBoard/components/standard/Ranking.vue -->
<!-- 個人の得点リスト (得点の高い順) -->
<template>
  <div class="flex flex-col gap-1 rounded-2xl p-2 shadow-xl" :style="boardRootStyle(settings)">
    <template v-if="rows.length > 0">
      <div
        v-for="row in rows"
        :key="row.user.userId"
        class="flex items-center gap-1.5 rounded-lg p-1 transition-all"
        :style="getRowStyle(row.rank, row.user.userId)"
      >
        <!-- 順位 -->
        <div
          class="ml-1 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg px-2 text-sm font-bold"
          :style="getRankBadgeStyle(row.rank)"
        >
          {{ row.rank }}
        </div>

        <UserAvatar :user="row.user" :size="28" />

        <!-- チーム色 -->
        <span
          v-if="row.user.team"
          class="inline-block h-3 w-3 shrink-0 rounded-full"
          :style="{ backgroundColor: teamColor(row.user.team) }"
        />

        <!-- 名前 -->
        <span class="min-w-0 grow truncate font-bold" :style="{ color: 'var(--rk-name)' }">{{
          row.user.userName
        }}</span>

        <!-- 優勝バッジ -->
        <WinnerBadge v-if="isWinner(row.user.userId)" />

        <!-- 得点 -->
        <span class="inline-flex h-8 shrink-0 items-center rounded-lg px-3 text-lg font-bold" :style="scoreBadgeStyle">
          {{ formatScore(row.user.score) }}
        </span>
      </div>
    </template>

    <!-- ユーザーが足りない分は、プレースホルダで limit 件の高さを確保する -->
    <div
      v-for="rank in emptyRanks"
      :key="rank"
      class="flex min-h-10 items-center gap-1.5 rounded-lg p-1"
      :style="getRowStyle(rank)"
    >
      <div
        class="ml-1 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg px-2 text-sm font-bold"
        :style="getRankBadgeStyle(rank)"
      >
        {{ rank }}
      </div>
      <div class="h-2 min-w-0 grow rounded-full" :style="{ backgroundColor: mix('var(--rk-text)', 20) }" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@product/types/ui'
  import { buildPlaceholderRanks, buildRanking, selectRankingRows } from '../../scripts/boardData'
  import { boardRootStyle, mix, teamColor, winnerRowStyle } from '../../parts/boardStyle'
  import UserAvatar from '../../parts/UserAvatar.vue'
  import WinnerBadge from '../../parts/WinnerBadge.vue'

  const props = withDefaults(
    defineProps<{ users: UserStatsRecord[]; settings: UserBoardType; winner?: WinnerType | null }>(),
    {
      winner: null,
    }
  )

  // 圏外の優勝者を末尾に足せるよう、切り捨てなしの順位から表示行を選ぶ
  const rows = computed(() =>
    selectRankingRows(buildRanking(props.users, Number.POSITIVE_INFINITY), props.settings.limit, props.winner?.userId)
  )
  const emptyRanks = computed(() => buildPlaceholderRanks(rows.value.length, props.settings.limit))

  const formatScore = (score: number) => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })

  // 優勝ユーザーの行は、金色のリングで強調する (優勝でない行は通常表示のまま)
  const isWinner = (userId: string) => props.winner?.userId === userId

  // 上位3位の行の背景(accent の濃淡で表現)
  const RANK_ROW_ALPHA = [70, 45, 25] as const
  const getRowStyle = (rank: number, userId?: string) => {
    if (userId && isWinner(userId)) return winnerRowStyle()
    const alpha = RANK_ROW_ALPHA[rank - 1]
    return alpha ? { backgroundColor: mix('var(--rk-accent)', alpha) } : {}
  }
  const getRankBadgeStyle = (rank: number) =>
    rank <= RANK_ROW_ALPHA.length
      ? { backgroundColor: 'var(--rk-accent)', color: 'var(--rk-bg)' }
      : { backgroundColor: mix('var(--rk-text)', 15), color: 'var(--rk-text)' }

  const scoreBadgeStyle = computed(() => ({ backgroundColor: mix('var(--rk-accent)', 25), color: 'var(--rk-text)' }))
</script>
