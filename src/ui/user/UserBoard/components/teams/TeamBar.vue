<!-- products/src/ui/user/UserBoard/components/teams/TeamBar.vue -->
<!-- チームの得点の割合 (太いピル型の積み上げバー。チームのキャラクターがバーの裏から顔を出す) -->
<template>
  <!-- ボードの背景は描かない (UserBoardSchema の color は使わない)。キャラクターがはみ出す分の高さは、上の余白で確保する -->
  <div class="w-full" :style="{ paddingTop: `${CHARACTER_SIZE - CHARACTER_SINK}px` }">
    <!-- 区間の幅は割合に比例 (最小幅あり) -->
    <div class="flex h-20 w-full gap-1.5">
      <div
        v-for="(bar, index) in segments"
        :key="bar.team"
        class="team-seg relative"
        :class="{ 'team-seg--winner': isWinner(bar.team) }"
        :style="{
          flexGrow: bar.share,
          flexBasis: 0,
          minWidth: `${SEGMENT_MIN_WIDTH_PERCENT}%`,
          zIndex: bar.zIndex,
          '--team-edge': `color-mix(in srgb, ${teamColor(bar.team)} 45%, black)`,
          '--shimmer-delay': `${index * 0.45}s`,
        }"
      >
        <!-- キャラクター: バーの裏から顔を出す。得点が増えると弾む -->
        <div
          class="pointer-events-none absolute left-1/2 -translate-x-1/2"
          :style="{ bottom: `calc(100% - ${CHARACTER_SINK}px)` }"
        >
          <div class="team-char" :class="bounceClass(bar.team)">
            <TeamCharacter :team="bar.team" :size="CHARACTER_SIZE" />
          </div>
        </div>

        <!-- バー本体 (光沢つき)。押した人 (winner) のチームは、金色のリングで強調する -->
        <div
          class="team-pill absolute inset-0 overflow-hidden rounded-full"
          :style="{
            backgroundColor: teamColor(bar.team),
            ...(isWinner(bar.team) ? winnerRingStyle() : {}),
          }"
        >
          <span class="team-gloss" />
          <span class="team-shimmer" />
        </div>
        <span v-if="isWinner(bar.team)" class="team-winner-glow absolute inset-0 rounded-full" />

        <!-- 得点: 1 位だけ縁取り。文字の大きさは区間の幅に合わせる -->
        <div
          class="team-score-box absolute inset-0 flex items-center justify-center"
          :style="{ color: teamContentColor(bar.team), '--chars': scoreText(bar).length }"
        >
          <span class="team-score" :class="{ 'team-score--top': bar.isTop }">{{ scoreText(bar) }}</span>
        </div>

        <!-- 加点ポップ -->
        <span v-for="pop in popsOf(bar.team)" :key="pop.id" class="team-pop">+{{ formatScore(pop.delta) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserBoardType } from '@/types/ui/user'
  import { buildTeamBars, formatScore, SEGMENT_MIN_WIDTH_PERCENT } from '@/ui/user/UserBoard/scripts/boardData'
  import { buildTeamBarSegments, interpolateScore, type TeamBarSegment } from '../../scripts/teamBarData'
  import { teamColor, teamContentColor, winnerRingStyle } from '@/ui/user/UserBoard/parts/boardStyle'
  import TeamCharacter from '@/ui/user/UserBoard/parts/TeamCharacter.vue'

  // settings は、他のコンポーネントと同じ props にそろえるために受け取る (color は使わない)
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

  const CHARACTER_SIZE = 120 // キャラクターの表示サイズ (px)
  const CHARACTER_SINK = 20 // キャラクターの下端を、バーの裏に隠す量 (px)
  const COUNT_UP_MS = 700 // 得点のカウントアップの時間 (バーの幅の変化と同じ)
  const POP_MS = 1100 // 加点ポップを出している時間

  const segments = computed(() =>
    buildTeamBarSegments(
      buildTeamBars(props.users, props.teamCount, props.winner?.team ? [props.winner.team] : [], props.teamScores)
    )
  )
  // winner は「押した人」のチーム。1 位とは限らない
  const isWinner = (team: DaisyUIColorType) => props.winner?.team === team

  // --- 得点の動き (カウントアップ・加点ポップ・キャラクターの弾み) ---
  const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

  interface ScorePop {
    id: number
    team: DaisyUIColorType
    delta: number
  }

  const shownScores = ref<Partial<Record<DaisyUIColorType, number>>>({}) // 表示中の得点 (カウントアップの途中の値)
  const bounceTicks = ref<Partial<Record<DaisyUIColorType, number>>>({}) // 弾みの回数 (偶奇で、アニメーションを再生し直す)
  const pops = ref<ScorePop[]>([])
  const lastScores = new Map<DaisyUIColorType, number>()
  const frames = new Map<DaisyUIColorType, number>()
  const timers = new Set<number>()
  let popSeq = 0

  const scoreText = (bar: TeamBarSegment) => formatScore(shownScores.value[bar.team] ?? bar.totalScore)
  const popsOf = (team: DaisyUIColorType) => pops.value.filter((pop) => pop.team === team)
  const bounceClass = (team: DaisyUIColorType) => {
    const tick = bounceTicks.value[team] ?? 0
    if (tick === 0) return ''
    return tick % 2 === 1 ? 'team-char--bounce-a' : 'team-char--bounce-b'
  }

  const cancelCountUp = (team: DaisyUIColorType) => {
    const frame = frames.get(team)
    if (frame !== undefined) cancelAnimationFrame(frame)
    frames.delete(team)
  }

  const startCountUp = (team: DaisyUIColorType, to: number) => {
    cancelCountUp(team)
    const from = shownScores.value[team] ?? to
    const startedAt = performance.now()
    const step = (now: number) => {
      const progress = Math.min((now - startedAt) / COUNT_UP_MS, 1)
      shownScores.value[team] = interpolateScore(from, to, progress)
      if (progress < 1) frames.set(team, requestAnimationFrame(step))
      else frames.delete(team)
    }
    frames.set(team, requestAnimationFrame(step))
  }

  const addPop = (team: DaisyUIColorType, delta: number) => {
    const id = ++popSeq
    const existing = pops.value.find((pop) => pop.team === team)
    // 続けて加点されたときは、1 つにまとめて出し直す
    if (existing) {
      existing.delta += delta
      existing.id = id
    } else {
      pops.value.push({ id, team, delta })
    }
    bounceTicks.value[team] = (bounceTicks.value[team] ?? 0) + 1
    const timer = window.setTimeout(() => {
      timers.delete(timer)
      pops.value = pops.value.filter((pop) => pop.id !== id)
    }, POP_MS)
    timers.add(timer)
  }

  watch(
    () => segments.value.map((bar) => [bar.team, bar.totalScore] as const),
    (entries) => {
      for (const [team, score] of entries) {
        const previous = lastScores.get(team)
        lastScores.set(team, score)
        if (previous === undefined) {
          shownScores.value[team] = score // 初回 (チームが現れたとき) は、動かさずに表示する
          continue
        }
        if (previous === score) continue
        if (prefersReducedMotion()) {
          cancelCountUp(team)
          shownScores.value[team] = score
          continue
        }
        startCountUp(team, score)
        if (score > previous) addPop(team, score - previous)
      }
    },
    { immediate: true }
  )

  onBeforeUnmount(() => {
    frames.forEach((frame) => cancelAnimationFrame(frame))
    frames.clear()
    timers.forEach((timer) => window.clearTimeout(timer))
    timers.clear()
  })
</script>

<style scoped>
  /* バーの幅: 少し弾みながら変わる */
  @media (prefers-reduced-motion: no-preference) {
    .team-seg {
      transition: flex-grow 700ms cubic-bezier(0.34, 1.3, 0.64, 1);
    }
  }

  /* バー本体の立体感: 下側の影 + 上側の光沢 + 流れる光 */
  .team-pill::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow:
      inset 0 -8px 12px rgba(0, 0, 0, 0.22),
      inset 0 2px 3px rgba(255, 255, 255, 0.35);
  }

  .team-gloss {
    position: absolute;
    top: 6px;
    right: 6%;
    left: 6%;
    height: 42%;
    border-radius: 9999px;
    background: linear-gradient(to bottom, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.05));
  }

  .team-shimmer {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 35%;
    opacity: 0;
    background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.45), transparent);
    transform: translateX(-120%) skewX(-18deg);
  }

  @media (prefers-reduced-motion: no-preference) {
    .team-shimmer {
      animation: team-shimmer 4s ease-in-out infinite;
      animation-delay: var(--shimmer-delay, 0s);
    }
  }

  @keyframes team-shimmer {
    0%,
    55% {
      opacity: 0;
      transform: translateX(-120%) skewX(-18deg);
    }
    60% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translateX(380%) skewX(-18deg);
    }
  }

  /* 得点: 区間の幅に合わせた大きさ (桁数が多いほど小さく) */
  .team-score-box {
    container-type: inline-size;
  }

  .team-score {
    font-size: clamp(0.875rem, calc(92cqw / (var(--chars, 4) * 0.62)), 2.5rem);
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    white-space: nowrap;
  }

  /* 1 位の得点だけ縁取り */
  .team-score--top {
    -webkit-text-stroke: 0.2em var(--team-edge);
    paint-order: stroke fill;
  }

  /* 押した人 (winner) のチーム: バーの輝きとキャラクターの発光 */
  .team-winner-glow {
    pointer-events: none;
    box-shadow: 0 0 26px 8px rgba(250, 204, 21, 0.75);
    opacity: 0.6;
  }

  .team-seg--winner .team-char {
    filter: drop-shadow(0 0 10px rgba(250, 204, 21, 0.85));
  }

  @media (prefers-reduced-motion: no-preference) {
    .team-winner-glow {
      animation: team-winner-pulse 1.1s ease-in-out infinite alternate;
    }
  }

  @keyframes team-winner-pulse {
    from {
      opacity: 0.35;
    }
    to {
      opacity: 1;
    }
  }

  /* キャラクターの弾み (連続した加点でも再生し直すため、同じ動きを 2 つ用意して交互に使う) */
  .team-char {
    transform-origin: 50% 100%;
  }

  @media (prefers-reduced-motion: no-preference) {
    .team-char--bounce-a {
      animation: team-bounce-a 0.5s ease-out;
    }
    .team-char--bounce-b {
      animation: team-bounce-b 0.5s ease-out;
    }
  }

  @keyframes team-bounce-a {
    0% {
      transform: scale(1, 1);
    }
    25% {
      transform: scale(1.12, 0.86);
    }
    55% {
      transform: translateY(-8px) scale(0.94, 1.1);
    }
    100% {
      transform: scale(1, 1);
    }
  }

  @keyframes team-bounce-b {
    0% {
      transform: scale(1, 1);
    }
    25% {
      transform: scale(1.12, 0.86);
    }
    55% {
      transform: translateY(-8px) scale(0.94, 1.1);
    }
    100% {
      transform: scale(1, 1);
    }
  }

  /* 加点ポップ: 「+30」が浮かんで消える */
  .team-pop {
    position: absolute;
    top: 0;
    left: 50%;
    z-index: 3;
    font-size: 1.75rem;
    font-weight: 800;
    color: #fff;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transform: translate(-50%, 0);
    -webkit-text-stroke: 0.2em rgba(0, 0, 0, 0.6);
    paint-order: stroke fill;
  }

  @media (prefers-reduced-motion: no-preference) {
    .team-pop {
      animation: team-pop 1.1s ease-out forwards;
    }
  }

  @keyframes team-pop {
    0% {
      opacity: 0;
      transform: translate(-50%, 10px) scale(0.6);
    }
    18% {
      opacity: 1;
      transform: translate(-50%, -14px) scale(1.25);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -64px) scale(1);
    }
  }
</style>
