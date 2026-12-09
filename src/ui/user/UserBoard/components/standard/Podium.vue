<!-- products/src/ui/user/UserBoard/components/standard/Podium.vue -->
<!-- 個人の得点 (表彰台)。上位3名を、左から 2位・1位・3位の並びで表示する -->
<template>
  <div class="flex flex-col gap-2 rounded-2xl p-3 shadow-xl" :style="boardRootStyle(settings)">
    <div class="flex items-end justify-center gap-2">
      <div
        v-for="slot in podium.slots"
        :key="slot.place"
        class="flex min-w-0 flex-1 basis-0 flex-col items-center gap-1"
      >
        <!-- ユーザー (いない位置は、プレースホルダで高さと幅を確保する) -->
        <template v-if="slot.row">
          <UserAvatar
            :user="slot.row.user"
            :size="avatarSize(slot.row.rank)"
            :style="isWinner(slot.row.user.userId) ? winnerRingStyle() : undefined"
          />
          <div class="flex w-full min-w-0 items-center justify-center gap-1">
            <span
              v-if="slot.row.user.team"
              class="inline-block h-3 w-3 shrink-0 rounded-full"
              :style="{ backgroundColor: teamColor(slot.row.user.team) }"
            />
            <span class="min-w-0 truncate text-center font-bold" :style="{ color: 'var(--rk-name)' }">{{
              slot.row.user.userName
            }}</span>
            <WinnerBadge v-if="isWinner(slot.row.user.userId)" />
          </div>
          <span
            class="inline-flex h-8 shrink-0 items-center rounded-lg px-3 text-lg font-bold"
            :style="scoreBadgeStyle()"
          >
            {{ formatScore(slot.row.user.score) }}
          </span>
        </template>
        <template v-else>
          <div
            class="shrink-0 rounded-full"
            :style="{
              width: `${avatarSize(slot.place)}px`,
              height: `${avatarSize(slot.place)}px`,
              ...placeholderStyle,
            }"
          />
          <div class="h-2 w-2/3 rounded-full" :style="placeholderStyle" />
          <div class="h-8" />
        </template>

        <!-- 台 (高さは順位で決まる。同点は同じ高さ) -->
        <div
          class="flex w-full items-start justify-center rounded-t-lg pt-1"
          :style="{
            height: `${pedestalHeight(slot.row?.rank ?? slot.place)}px`,
            ...rankRowStyle(slot.row?.rank ?? slot.place),
          }"
        >
          <div
            class="inline-flex h-6 min-w-6 items-center justify-center rounded-lg px-2 text-sm font-bold"
            :style="rankBadgeStyle(slot.row?.rank ?? slot.place)"
          >
            {{ slot.row?.rank ?? slot.place }}
          </div>
        </div>
      </div>
    </div>

    <!-- 4位以下の優勝者は、実際の順位のまま下に1行だけ添える -->
    <div v-if="podium.extra" class="flex items-center gap-1.5 rounded-lg p-1" :style="winnerRowStyle()">
      <div
        class="ml-1 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg px-2 text-sm font-bold"
        :style="rankBadgeStyle(podium.extra.rank)"
      >
        {{ podium.extra.rank }}
      </div>
      <UserAvatar :user="podium.extra.user" :size="28" />
      <span class="min-w-0 grow truncate font-bold" :style="{ color: 'var(--rk-name)' }">{{
        podium.extra.user.userName
      }}</span>
      <WinnerBadge />
      <span class="inline-flex h-8 shrink-0 items-center rounded-lg px-3 text-lg font-bold" :style="scoreBadgeStyle()">
        {{ formatScore(podium.extra.user.score) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@product/types/ui'
  import { buildPodium, buildRanking, formatScore, PODIUM_SIZE, selectRankingRows } from '../../scripts/boardData'
  import {
    boardRootStyle,
    mix,
    rankBadgeStyle,
    rankRowStyle,
    scoreBadgeStyle,
    teamColor,
    winnerRingStyle,
    winnerRowStyle,
  } from '../../parts/boardStyle'
  import UserAvatar from '../../parts/UserAvatar.vue'
  import WinnerBadge from '../../parts/WinnerBadge.vue'

  // 表彰台は3名固定で、表示件数の設定は使わない
  const props = withDefaults(
    defineProps<{ users: UserStatsRecord[]; settings: UserBoardType; winner?: WinnerType | null }>(),
    {
      winner: null,
    }
  )

  // 圏外の優勝者を末尾に足せるよう、切り捨てなしの順位から表示行を選ぶ
  const podium = computed(() =>
    buildPodium(
      selectRankingRows(buildRanking(props.users, Number.POSITIVE_INFINITY), PODIUM_SIZE, props.winner?.userId)
    )
  )

  const isWinner = (userId: string) => props.winner?.userId === userId

  // 順位ごとの大きさ (1位が最も大きい)
  const PEDESTAL_HEIGHT = [72, 56, 40] as const
  const pedestalHeight = (rank: number) => PEDESTAL_HEIGHT[Math.min(rank, PEDESTAL_HEIGHT.length) - 1]
  const avatarSize = (rank: number) => (rank === 1 ? 56 : 44)

  const placeholderStyle = computed(() => ({ backgroundColor: mix('var(--rk-text)', 20) }))
</script>
