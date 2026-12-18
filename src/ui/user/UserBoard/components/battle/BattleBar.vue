<!-- products/src/ui/user/UserBoard/components/battle/BattleBar.vue -->
<!-- 1 vs 1 のチーム戦: 2 チームの得点を、左右から押し合うバーで対比する (差が大きいほど極端に押し込む) -->
<template>
  <div class="flex flex-col gap-3 rounded-2xl p-3 shadow-xl" :style="boardRootStyle(settings)">
    <!-- 見出し: チーム名と得点 (左右は固定。得点が中央側) -->
    <div class="flex items-end justify-between gap-4">
      <div class="flex min-w-0 items-center gap-2">
        <span class="min-w-0 truncate font-bold" :style="{ color: 'var(--rk-name)' }">{{ teamName(leftTeam) }}</span>
        <WinnerBadge v-if="isWinner(leftTeam)" />
        <span class="shrink-0 text-3xl leading-none font-bold tabular-nums">{{ formatScore(battle.leftScore) }}</span>
      </div>
      <div class="flex min-w-0 flex-row-reverse items-center gap-2">
        <span class="min-w-0 truncate font-bold" :style="{ color: 'var(--rk-name)' }">{{ teamName(rightTeam) }}</span>
        <WinnerBadge v-if="isWinner(rightTeam)" />
        <span class="shrink-0 text-3xl leading-none font-bold tabular-nums">{{ formatScore(battle.rightScore) }}</span>
      </div>
    </div>

    <!-- 押し合いバー: 背景が右チーム、左チームの領域が境界線まで伸びる -->
    <div
      class="relative h-24 overflow-hidden rounded-xl"
      :style="{ backgroundColor: teamColor(rightTeam) }"
      role="img"
      :aria-label="`${teamName(leftTeam)} ${formatScore(battle.leftScore)} 対 ${teamName(rightTeam)} ${formatScore(battle.rightScore)}`"
    >
      <!-- 左チームの領域 (右端が境界線) -->
      <div
        class="absolute inset-y-0 left-0 transition-[width] duration-1000 ease-out"
        :style="{ width: `${battle.boundary}%`, backgroundColor: teamColor(leftTeam), '--amp': amplitude }"
      >
        <div class="battle-push absolute inset-y-0 right-0 flex items-center">
          <div class="transition-transform duration-1000 ease-out" :style="fighterStyle('left')">
            <TeamCharacter :team="leftTeam" :size="ICON_SIZE" />
          </div>
        </div>
        <!-- 衝突の火花: 揺れは、キャラクターと同じ周期 -->
        <div class="battle-push absolute inset-y-0 -right-1 w-2" aria-hidden="true">
          <div class="battle-spark h-full w-full rounded-full" />
        </div>
      </div>

      <!-- 右チームの領域 (左端が境界線) -->
      <div
        class="absolute inset-y-0 right-0 transition-[width] duration-1000 ease-out"
        :style="{ width: `${100 - battle.boundary}%`, '--amp': amplitude }"
      >
        <div class="battle-push absolute inset-y-0 left-0 flex items-center">
          <div class="transition-transform duration-1000 ease-out" :style="fighterStyle('right')">
            <TeamCharacter :team="rightTeam" :size="ICON_SIZE" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserBoardType } from '@/types/ui/user'
  import { BATTLE_TEAMS, buildBattle } from '@/ui/user/UserBoard/scripts/battleData'
  import { useTeamNames } from '@/ui/user/UserBoard/composables/useTeamNames'
  import { boardRootStyle, teamColor } from '@/ui/user/UserBoard/boardStyle'
  import TeamCharacter from '@/ui/user/UserBoard/components/TeamCharacter.vue'
  import WinnerBadge from '@/ui/user/UserBoard/components/WinnerBadge.vue'

  const props = withDefaults(
    defineProps<{
      users: UserStatsRecord[] // UserBoardSelector が全コンポーネントに渡す。この表示では使わない (チーム得点だけで描く)
      settings: UserBoardType
      winner?: WinnerType | null
      teamScores?: TeamScoresType
    }>(),
    { winner: null, teamScores: () => ({}) }
  )

  const ICON_SIZE = 72
  const [leftTeam, rightTeam] = BATTLE_TEAMS

  const { teamName } = useTeamNames()
  const battle = computed(() => buildBattle(props.teamScores))
  const isWinner = (team: DaisyUIColorType) => props.winner?.team === team
  const formatScore = (score: number) => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })

  // 互角なほど大きく、差が開くほど小刻みに揺らす (押し合いの振れ幅)
  const amplitude = computed(() => `${(3 + 6 * (1 - Math.abs(battle.value.lead))).toFixed(1)}px`)

  // 押している側は大きく前傾し、押し込まれた側は壁に向かって潰れる (transform の形は常に同じにして、滑らかに遷移させる)
  const fighterStyle = (side: 'left' | 'right') => {
    const power = side === 'left' ? battle.value.lead : -battle.value.lead // 1 = 押している、-1 = 押し込まれている
    const lean = power > 0 ? (side === 'left' ? 1 : -1) * 8 * power : 0
    const scaleX = power >= 0 ? 1 + 0.12 * power : 1 - 0.35 * -power
    const scaleY = power >= 0 ? scaleX : 1 + 0.1 * -power
    return {
      transform: `rotate(${lean.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
      transformOrigin: 'center bottom',
    }
  }
</script>

<style scoped>
  /* 境界線とキャラクターは、同じ周期で揺らして、一つの押し合いに見せる */
  .battle-push {
    animation: battle-push 0.45s ease-in-out infinite alternate;
  }
  .battle-spark {
    background: rgba(255, 255, 255, 0.92);
    box-shadow: 0 0 12px 3px rgba(255, 255, 255, 0.7);
    animation: battle-spark 0.3s ease-in-out infinite alternate;
  }
  @keyframes battle-push {
    from {
      transform: translateX(calc(var(--amp) * -1));
    }
    to {
      transform: translateX(var(--amp));
    }
  }
  @keyframes battle-spark {
    from {
      opacity: 1;
    }
    to {
      opacity: 0.55;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .battle-push,
    .battle-spark {
      animation: none;
    }
  }
</style>
