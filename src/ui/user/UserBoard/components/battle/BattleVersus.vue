<!-- products/src/ui/user/UserBoard/components/battle/BattleVersus.vue -->
<!-- 1 vs 1 のチーム戦 (格闘ゲーム風): リードした側が満タン、追う側は体力ゲージが削られる。削られた分は残像が遅れて追い、被弾でポートレートが弾かれる -->
<template>
  <div class="rounded-2xl p-3 shadow-xl" :style="boardRootStyle(settings)">
    <div class="grid grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
      <template v-for="side in sides" :key="side.key">
        <!-- ポートレート (追う側がピンチのときは、色が褪せる) -->
        <div
          :ref="(el) => setPortrait(side.key, el)"
          class="row-span-2 row-start-1"
          :class="side.portraitCol"
          :style="{ filter: side.pinch ? 'saturate(0.45)' : 'none', transition: 'filter 0.6s' }"
        >
          <TeamCharacter :team="side.team" :size="PORTRAIT_SIZE" />
        </div>

        <!-- 体力ゲージ: 中央側が基点で、外側へ向かって減る。斜めに切って、格闘ゲームらしくする -->
        <div
          class="relative row-start-1 h-7 overflow-hidden"
          :class="side.gaugeCol"
          :style="{ backgroundColor: mix('var(--rk-text)', 15), clipPath: side.clip }"
        >
          <div
            class="battle-lag absolute inset-y-0"
            :class="side.anchor"
            :style="{ width: side.width, backgroundColor: LAG_COLOR }"
          />
          <div
            class="battle-fill absolute inset-y-0"
            :class="[side.anchor, { 'battle-pinch': side.pinch }]"
            :style="{
              width: side.width,
              backgroundColor: teamColor(side.team),
              boxShadow: 'inset 0 -7px 0 rgba(0, 0, 0, 0.18)',
            }"
          />
        </div>

        <!-- チーム名と得点 (得点が中央側) -->
        <div
          class="row-start-2 flex min-w-0 items-baseline justify-between gap-2"
          :class="[side.gaugeCol, side.infoDirection]"
        >
          <span class="flex min-w-0 items-center gap-1">
            <span class="min-w-0 truncate font-bold" :style="{ color: 'var(--rk-name)' }">{{
              teamName(side.team)
            }}</span>
            <WinnerBadge v-if="isWinner(side.team)" />
          </span>
          <span class="shrink-0 text-2xl leading-none font-bold tabular-nums">{{ formatScore(side.score) }}</span>
        </div>
      </template>

      <!-- 中央: VS と得点差 -->
      <div class="col-start-3 row-span-2 row-start-1 flex flex-col items-center gap-1 px-1">
        <span class="text-3xl leading-none font-black italic" :style="{ color: 'var(--rk-accent)' }">VS</span>
        <span class="rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap tabular-nums" :style="diffStyle">
          {{ diffLabel }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, watch } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserBoardType } from '@/types/ui/user'
  import { BATTLE_TEAMS } from '@/ui/user/UserBoard/scripts/battleData'
  import { buildVersus } from '../../scripts/versusData'
  import { useTeamNames } from '@/ui/user/UserBoard/composables/useTeamNames'
  import { boardRootStyle, mix, teamColor, teamContentColor } from '@/ui/user/UserBoard/boardStyle'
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

  type SideKey = 'left' | 'right'

  const PORTRAIT_SIZE = 56
  const LAG_COLOR = '#fbbf24' // 削られた分の残像 (格闘ゲームの黄色いトレイル)
  const [leftTeam, rightTeam] = BATTLE_TEAMS

  const { teamName } = useTeamNames()
  const versus = computed(() => buildVersus(props.teamScores))
  const isWinner = (team: DaisyUIColorType) => props.winner?.team === team
  const formatScore = (score: number) => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })

  // 左右の違い (グリッドの列・ゲージの基点・斜めの向き) をまとめる。クラス名は、Tailwind が拾えるよう文字列のまま書く
  const sides = computed(() => {
    const percent = (ratio: number) => `${(ratio * 100).toFixed(1)}%`
    return [
      {
        key: 'left' as SideKey,
        team: leftTeam,
        ...versus.value.left,
        width: percent(versus.value.left.ratio),
        portraitCol: 'col-start-1',
        gaugeCol: 'col-start-2',
        anchor: 'right-0',
        infoDirection: '',
        clip: 'polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%)',
      },
      {
        key: 'right' as SideKey,
        team: rightTeam,
        ...versus.value.right,
        width: percent(versus.value.right.ratio),
        portraitCol: 'col-start-5',
        gaugeCol: 'col-start-4',
        anchor: 'left-0',
        infoDirection: 'flex-row-reverse',
        clip: 'polygon(12px 0, 100% 0, 100% 100%, 0 100%)',
      },
    ]
  })

  // 得点差: リードしている側のチーム色。同点は「互角」
  const leaderTeam = computed(() =>
    versus.value.leader === 'left' ? leftTeam : versus.value.leader === 'right' ? rightTeam : null
  )
  const diffLabel = computed(() => (leaderTeam.value ? `+${formatScore(versus.value.diff)}` : '互角'))
  const diffStyle = computed(() =>
    leaderTeam.value
      ? { backgroundColor: teamColor(leaderTeam.value), color: teamContentColor(leaderTeam.value) }
      : { backgroundColor: mix('var(--rk-text)', 15), color: 'var(--rk-text)' }
  )

  // ---- 被弾: 残量が減った側のポートレートを、外側へ弾く ----
  const portraits: Record<SideKey, HTMLElement | null> = { left: null, right: null }
  const setPortrait = (key: SideKey, el: unknown) => {
    portraits[key] = el instanceof HTMLElement ? el : null
  }

  const playHit = (side: SideKey) => {
    const el = portraits[side]
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dir = side === 'left' ? -1 : 1 // 外側へ
    el.animate(
      [
        { transform: 'translateX(0)', filter: 'brightness(1)' },
        { transform: `translateX(${dir * 10}px) rotate(${dir * 6}deg)`, filter: 'brightness(2.4)', offset: 0.25 },
        { transform: `translateX(${dir * -4}px)`, filter: 'brightness(1)', offset: 0.6 },
        { transform: 'translateX(0)', filter: 'brightness(1)' },
      ],
      { duration: 450, easing: 'ease-out' }
    )
  }

  watch(
    () => [versus.value.left.ratio, versus.value.right.ratio] as const,
    ([left, right], [previousLeft, previousRight]) => {
      if (left < previousLeft) playHit('left')
      if (right < previousRight) playHit('right')
    }
  )
</script>

<style scoped>
  /* 本体のゲージは素早く、残像は遅れて追う (減るときだけ、黄色い帯が見える) */
  .battle-fill {
    transition: width 0.25s ease-out;
  }
  .battle-lag {
    transition: width 0.9s ease-out 0.45s;
  }
  /* ピンチ: ゲージの点滅 */
  .battle-pinch {
    animation: battle-pinch 0.5s steps(1, end) infinite;
  }
  @keyframes battle-pinch {
    0% {
      filter: brightness(1);
    }
    50% {
      filter: brightness(1.8) saturate(1.4);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .battle-fill,
    .battle-lag {
      transition: none;
    }
    .battle-pinch {
      animation: none;
    }
  }
</style>
