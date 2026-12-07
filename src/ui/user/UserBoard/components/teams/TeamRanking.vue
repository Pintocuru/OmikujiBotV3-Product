<!-- products/src/ui/user/UserBoard/components/teams/TeamRanking.vue -->
<!-- チーム別の合計得点と、チームごとの個人ランキング -->
<template>
  <div
    ref="root"
    class="flex flex-col gap-2 overflow-hidden rounded-2xl p-2 shadow-xl h-full w-full"
    :style="{ ...boardRootStyle(settings) }"
  >
    <section
      v-for="bar in teams"
      :key="bar.team"
      class="flex min-h-0 flex-col overflow-hidden rounded-xl"
      :style="{ maxHeight: teamAreaMaxHeight }"
    >
      <!-- チーム合計得点: スクロール領域の外に固定 -->
      <header
        class="flex shrink-0 items-center justify-between gap-2 rounded-lg px-2 py-1.5"
        :style="{
          backgroundColor: teamColor(bar.team),
          color: teamContentColor(bar.team),
          ...(isWinnerTeam(bar.team) ? winnerRingStyle() : {}),
        }"
      >
        <TeamCharacter :team="bar.team" :size="28" />
        <span class="min-w-0 grow truncate text-sm font-bold">{{ teamName(bar.team) }}</span>
        <!-- 優勝バッジ -->
        <WinnerBadge v-if="isWinnerTeam(bar.team)" />
        <span class="shrink-0 text-lg leading-none font-bold">{{ formatScore(bar.totalScore) }}</span>
      </header>

      <!-- 個人ランキング: 領域を超えた場合のみ自動スクロール -->
      <div class="min-h-0 overflow-hidden" data-team-scroll>
        <div class="flex flex-col gap-1 pt-1">
          <div
            v-for="row in rankingRows(bar.team)"
            :key="row.user.userId"
            data-real-row
            class="flex min-h-9 items-center gap-1 rounded-lg p-1"
            :style="getRowStyle(row.rank, row.user.userId)"
          >
            <div
              class="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md px-1 text-xs font-bold"
              :style="getRankBadgeStyle(row.rank)"
            >
              {{ row.rank }}
            </div>
            <UserAvatar :user="row.user" :size="24" />
            <span class="min-w-0 grow truncate text-sm font-bold" :style="{ color: 'var(--rk-name)' }">
              {{ row.user.userName }}
            </span>
            <!-- 優勝バッジ -->
            <WinnerBadge v-if="isWinnerUser(row.user.userId)" />
            <span class="shrink-0 rounded-md px-1.5 py-1 text-sm font-bold" :style="scoreBadgeStyle">
              {{ formatScore(row.user.score) }}
            </span>
          </div>

          <!-- ユーザーが limit に足りない分は、プレースホルダ行で補う (チームにメンバーがいなくても limit 件の高さを確保) -->
          <div
            v-for="rank in placeholderRanks(bar.team)"
            :key="`placeholder-${rank}`"
            class="flex min-h-9 items-center gap-1 rounded-lg p-1"
            :style="getRowStyle(rank)"
          >
            <div
              class="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md px-1 text-xs font-bold"
              :style="getRankBadgeStyle(rank)"
            >
              {{ rank }}
            </div>
            <div class="h-2 min-w-0 grow rounded-full" :style="{ backgroundColor: mix('var(--rk-text)', 20) }" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@product/types/ui'
  import { buildPlaceholderRanks, buildRanking, buildTeamBars } from '../../scripts/boardData'
  import { useTeamNames } from '../../composables/useTeamNames'
  import { boardRootStyle, mix, teamColor, teamContentColor, winnerRingStyle } from '../../parts/boardStyle'
  import TeamCharacter from '../../parts/TeamCharacter.vue'
  import UserAvatar from '../../parts/UserAvatar.vue'
  import WinnerBadge from '../../parts/WinnerBadge.vue'

  const props = withDefaults(
    defineProps<{
      users: UserStatsRecord[]
      settings: UserBoardType
      winner?: WinnerType | null
      teamScores?: TeamScoresType
    }>(),
    { winner: null, teamScores: () => ({}) }
  )

  const root = ref<HTMLElement | null>(null)
  // 表示チーム = 先頭 teamCount 色 + メンバーがいる色 + 優勝チーム (teamCount は表示チーム数の下限)
  const teams = computed(() =>
    buildTeamBars(
      props.users,
      props.settings.teamCount,
      props.winner?.team ? [props.winner.team] : [],
      props.teamScores
    )
  )
  const { teamName } = useTeamNames()
  // teamCount を超えてメンバーのいるチームがあっても、全チームが 80vh に収まるよう、表示チーム数で割る
  const areaCount = computed(() => Math.max(teams.value.length, 1))
  const teamAreaMaxHeight = computed(() => `calc((80vh - 1rem - 0.5rem * ${areaCount.value - 1}) / ${areaCount.value})`)

  const rankingRows = (team: UserStatsRecord['team']) =>
    buildRanking(
      props.users.filter((user) => user.team === team),
      props.settings.limit
    )
  const placeholderRanks = (team: UserStatsRecord['team']) =>
    buildPlaceholderRanks(rankingRows(team).length, props.settings.limit)

  const formatScore = (score: number) => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })

  // 優勝の強調 (チームの見出しと、優勝ユーザーの行)
  const isWinnerTeam = (team: UserStatsRecord['team']) => props.winner?.team === team
  const isWinnerUser = (userId: string) => props.winner?.userId === userId

  const RANK_ROW_ALPHA = [70, 45, 25] as const
  const getRowStyle = (rank: number, userId?: string) => {
    if (userId && isWinnerUser(userId)) return winnerRingStyle()
    const alpha = RANK_ROW_ALPHA[rank - 1]
    return alpha ? { backgroundColor: mix('var(--rk-accent)', alpha) } : {}
  }
  const getRankBadgeStyle = (rank: number) =>
    rank <= RANK_ROW_ALPHA.length
      ? { backgroundColor: 'var(--rk-accent)', color: 'var(--rk-bg)' }
      : { backgroundColor: mix('var(--rk-text)', 15), color: 'var(--rk-text)' }
  const scoreBadgeStyle = computed(() => ({
    backgroundColor: mix('var(--rk-accent)', 25),
    color: 'var(--rk-text)',
  }))

  // はみ出すランキングだけを、上から下・下から上へゆっくり往復させる
  // scrollTop はブラウザ側で整数化されるため、1px 未満の刻みを scrollTop の読み書きで積むと 0 に戻り続けて動かない。
  // 位置は JS 側で小数で積算し、scrollTop へ代入する (表示は整数化されても、位置は進む)
  let scrollTimer: ReturnType<typeof setInterval> | undefined
  const SCROLL_STEP = 0.45
  const TICK_MS = 30
  const TOP_PAUSE_MS = 1800
  const BOTTOM_PAUSE_MS = 1500
  const scrollPositions = new Map<HTMLElement, number>()

  const resetScrollAreas = () => {
    root.value?.querySelectorAll<HTMLElement>('[data-team-scroll]').forEach((area) => {
      scrollPositions.set(area, 0)
      area.scrollTop = 0
      delete area.dataset.scrollMode
      delete area.dataset.pauseUntil
    })
  }

  onMounted(() => {
    scrollTimer = setInterval(() => {
      const now = Date.now()
      root.value?.querySelectorAll<HTMLElement>('[data-team-scroll]').forEach((area) => {
        // スクロール範囲は実メンバー行の末尾まで。プレースホルダ行 (limit に足りない分の高さ確保) は
        // スクロール対象にしない (メンバーが少ないチームが、空の行を延々とスクロールしないようにする)
        const realRows = area.querySelectorAll<HTMLElement>('[data-real-row]')
        const lastRealRow = realRows[realRows.length - 1]
        const inner = area.firstElementChild
        const realHeight =
          lastRealRow && inner ? lastRealRow.getBoundingClientRect().bottom - inner.getBoundingClientRect().top : 0
        const maxScroll = Math.max(0, realHeight - area.clientHeight)
        if (maxScroll <= 1) {
          scrollPositions.set(area, 0)
          area.scrollTop = 0
          delete area.dataset.scrollMode
          return
        }

        const mode = area.dataset.scrollMode
        if (!mode) {
          area.dataset.scrollMode = 'topPause'
          area.dataset.pauseUntil = String(now + TOP_PAUSE_MS)
          return
        }

        if (mode === 'topPause') {
          if (now >= Number(area.dataset.pauseUntil)) area.dataset.scrollMode = 'down'
          return
        }
        if (mode === 'down') {
          const pos = Math.min((scrollPositions.get(area) ?? area.scrollTop) + SCROLL_STEP, maxScroll)
          scrollPositions.set(area, pos)
          area.scrollTop = pos
          if (pos >= maxScroll) {
            area.dataset.scrollMode = 'bottomPause'
            area.dataset.pauseUntil = String(now + BOTTOM_PAUSE_MS)
          }
          return
        }
        if (mode === 'bottomPause') {
          if (now >= Number(area.dataset.pauseUntil)) area.dataset.scrollMode = 'up'
          return
        }

        const pos = Math.max((scrollPositions.get(area) ?? area.scrollTop) - SCROLL_STEP, 0)
        scrollPositions.set(area, pos)
        area.scrollTop = pos
        if (pos <= 0) {
          area.dataset.scrollMode = 'topPause'
          area.dataset.pauseUntil = String(now + TOP_PAUSE_MS)
        }
      })
    }, TICK_MS)
  })

  watch(
    () => [props.settings.teamCount, props.settings.limit],
    async () => {
      await nextTick()
      resetScrollAreas()
    },
    { deep: true }
  )

  onBeforeUnmount(() => {
    if (scrollTimer !== undefined) clearInterval(scrollTimer)
  })
</script>
