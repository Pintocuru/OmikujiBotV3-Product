<!-- products/src/ui/user/UserBoard/components/motif/Zabuton.vue -->
<!-- 座布団: 得点 1 点につき座布団を 1 枚、ユーザーごとに積み上げる (高い順に左から)。縮めず、はみ出したらそのまま -->
<template>
  <!-- 枠の下端を基準に積むので、枚数が多いときは上へはみ出す (表示されるのは座布団だけになってよい) -->
  <div class="relative min-h-40 w-full" :style="{ ...boardRootStyle(settings), backgroundColor: 'transparent' }">
    <TransitionGroup name="zabuton" tag="div" class="absolute inset-x-0 bottom-0 flex items-end gap-2 px-2 pb-2">
      <div v-for="lane in lanes" :key="lane.key" class="flex min-w-0 flex-1 basis-0 flex-col items-center gap-1">
        <template v-if="lane.user">
          <UserAvatar
            :user="lane.user"
            :size="44"
            :style="isWinner(lane.user.userId) ? winnerRingStyle() : undefined"
          />
          <LaneCaption :user="lane.user" :winner="isWinner(lane.user.userId)" />
          <!-- 座布団の山 (1 枚の高さ × 枚数。1 つの要素に繰り返しで描く) -->
          <div class="cushion-stack w-full" :style="stackStyle(lane.user.score)" />
        </template>
        <div v-else class="h-2 w-2/3 rounded-full" :style="{ backgroundColor: mix('var(--rk-text)', 20) }" />
      </div>
    </TransitionGroup>

    <!-- 地面 -->
    <div
      class="absolute inset-x-0 bottom-0 h-2 rounded-full"
      :style="{ backgroundColor: mix('var(--rk-accent)', 40) }"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@/types/ui/user'
  import { buildLanes, cushionCount, LANE_LIMIT } from '../../scripts/laneData'
  import { boardRootStyle, mix, winnerRingStyle } from '@/ui/user/UserBoard/boardStyle'
  import LaneCaption from '../../components/LaneCaption.vue'
  import UserAvatar from '@/ui/user/UserBoard/components/UserAvatar.vue'

  const props = withDefaults(
    defineProps<{ users: UserStatsRecord[]; settings: UserBoardType; winner?: WinnerType | null }>(),
    {
      winner: null,
    }
  )

  // 順位順のまま並べる (先頭が左)
  const lanes = computed(() => buildLanes(props.users, LANE_LIMIT, props.winner?.userId))

  const isWinner = (userId: string) => props.winner?.userId === userId

  // 座布団 1 枚の高さ (px)。枚数が増えても縮めない
  const CUSHION_HEIGHT = 18
  const stackStyle = (score: number) => ({
    height: `${cushionCount(score) * CUSHION_HEIGHT}px`,
    maskSize: `100% ${CUSHION_HEIGHT}px`,
    WebkitMaskSize: `100% ${CUSHION_HEIGHT}px`,
  })
</script>

<style scoped>
  /* 座布団の形 (角丸の板) を、枚数分だけ繰り返す。色は accent */
  .cushion-stack {
    background-color: var(--rk-accent);
    -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 18' preserveAspectRatio='none'%3E%3Crect x='1' y='2' width='98' height='14' rx='7' fill='%23000'/%3E%3C/svg%3E");
    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 18' preserveAspectRatio='none'%3E%3Crect x='1' y='2' width='98' height='14' rx='7' fill='%23000'/%3E%3C/svg%3E");
    -webkit-mask-repeat: repeat-y;
    mask-repeat: repeat-y;
    -webkit-mask-position: bottom;
    mask-position: bottom;
  }

  @media (prefers-reduced-motion: no-preference) {
    /* 積まれるとき・抜けるときに、少し弾む */
    .cushion-stack {
      transition: height 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .zabuton-move {
      transition: transform 0.6s ease;
    }
  }
</style>
