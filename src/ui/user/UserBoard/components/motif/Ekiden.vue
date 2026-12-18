<!-- products/src/ui/user/UserBoard/components/motif/Ekiden.vue -->
<!-- 駅伝: 得点の高い順に、アイコンを横に等間隔で並べる (先頭が右端のゴール側)。順位が入れ替わるとスライドする -->
<template>
  <div class="flex items-center gap-2 rounded-2xl p-3 shadow-xl" :style="boardRootStyle(settings)">
    <TransitionGroup name="ekiden" tag="div" class="flex min-w-0 flex-1 items-end gap-1">
      <div
        v-for="(lane, index) in runners"
        :key="lane.key"
        class="flex min-w-0 flex-1 basis-0 flex-col items-center gap-1"
      >
        <!-- 順位 -->
        <div
          class="inline-flex h-6 min-w-6 items-center justify-center rounded-lg px-1.5 text-sm font-bold"
          :style="rankBadgeStyle(lane.rank)"
        >
          {{ lane.rank }}
        </div>

        <template v-if="lane.user">
          <!-- 走っているように弾ませる (走り出しをずらして、そろわないようにする) -->
          <div class="ekiden-runner" :style="{ animationDelay: `${(index % 5) * -0.13}s` }">
            <UserAvatar
              :user="lane.user"
              :size="44"
              :style="isWinner(lane.user.userId) ? winnerRingStyle() : undefined"
            />
          </div>
          <LaneCaption :user="lane.user" :winner="isWinner(lane.user.userId)" />
        </template>
        <template v-else>
          <div class="h-11 w-11 shrink-0 rounded-full" :style="placeholderStyle" />
          <div class="h-2 w-2/3 rounded-full" :style="placeholderStyle" />
          <div class="h-7" />
        </template>
      </div>
    </TransitionGroup>

    <!-- ゴール (先頭の側) -->
    <Flag class="h-7 w-7 shrink-0" :style="{ color: 'var(--rk-accent)' }" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Flag } from '@lucide/vue'
  import type { UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@/types/ui/user'
  import { buildLanes, LANE_LIMIT } from '../../scripts/laneData'
  import { boardRootStyle, mix, rankBadgeStyle, winnerRingStyle } from '@/ui/user/UserBoard/boardStyle'
  import LaneCaption from '../../components/LaneCaption.vue'
  import UserAvatar from '@/ui/user/UserBoard/components/UserAvatar.vue'

  const props = withDefaults(
    defineProps<{ users: UserStatsRecord[]; settings: UserBoardType; winner?: WinnerType | null }>(),
    {
      winner: null,
    }
  )

  // 順位順のレーンを逆にして、先頭を右端 (ゴール側) に置く
  const runners = computed(() => [...buildLanes(props.users, LANE_LIMIT, props.winner?.userId)].reverse())

  const isWinner = (userId: string) => props.winner?.userId === userId

  const placeholderStyle = computed(() => ({ backgroundColor: mix('var(--rk-text)', 20) }))
</script>

<style scoped>
  /* 順位が入れ替わるときの横スライド */
  .ekiden-move {
    transition: transform 0.6s ease;
  }

  @media (prefers-reduced-motion: no-preference) {
    .ekiden-runner {
      animation: ekiden-run 0.42s ease-in-out infinite alternate;
    }
  }

  @keyframes ekiden-run {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-5px);
    }
  }
</style>
