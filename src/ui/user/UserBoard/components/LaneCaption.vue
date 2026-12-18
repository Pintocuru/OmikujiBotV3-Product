<!-- products/src/ui/user/UserBoard/components/LaneCaption.vue -->
<!-- motif セットのレーン用の名前と得点 (チーム色・優勝バッジ付き) -->
<template>
  <div class="flex w-full min-w-0 flex-col items-center gap-1">
    <div class="flex w-full min-w-0 items-center justify-center gap-1">
      <span
        v-if="user.team"
        class="inline-block h-3 w-3 shrink-0 rounded-full"
        :style="{ backgroundColor: teamColor(user.team) }"
      />
      <span class="min-w-0 truncate text-center font-bold" :style="{ color: 'var(--rk-name)' }">{{
        user.userName
      }}</span>
      <WinnerBadge v-if="winner" />
    </div>
    <span class="inline-flex h-7 shrink-0 items-center rounded-lg px-2 font-bold" :style="scoreBadgeStyle()">
      {{ formatScore(user.score) }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import type { UserStatsRecord } from '@/types/api'
  import { formatScore } from '@/ui/user/UserBoard/scripts/boardData'
  import { scoreBadgeStyle, teamColor } from '@/ui/user/UserBoard/boardStyle'
  import WinnerBadge from '@/ui/user/UserBoard/components/WinnerBadge.vue'

  defineProps<{ user: UserStatsRecord; winner: boolean }>()
</script>
