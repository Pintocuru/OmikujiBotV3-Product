// products/src/ui/user/UserBoard/scripts/teamBarData.ts
// teamBar (チームの得点バー) の表示データを作る (純粋関数)
import { TEAM_COLOR_ORDER } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import type { TeamBar } from '@/ui/user/UserBoard/scripts/boardData'

export interface TeamBarSegment extends TeamBar {
  rank: number // 順位 (同点は同順位: 1, 1, 3, ...)
  isTop: boolean // 1 位 (得点が 0 以下のときは該当なし。同点は全員)
  zIndex: number // キャラクターが重なったときの前後 (順位が高いほど大きい。同順位は同じ値)
}

/**
 * 区間の並びと順位を決める
 * 並びは TEAM_COLOR_ORDER の順で固定する (順位が入れ替わっても区間は動かさず、幅だけが変わる)
 * bars は buildTeamBars の結果 (どの並びでもよい)
 */
export function buildTeamBarSegments(bars: TeamBar[]): TeamBarSegment[] {
  const orderOf = (team: DaisyUIColorType) => {
    const index = TEAM_COLOR_ORDER.indexOf(team)
    return index === -1 ? TEAM_COLOR_ORDER.length : index
  }
  return bars
    .map((bar) => {
      const rank = bars.filter((other) => other.totalScore > bar.totalScore).length + 1
      return { ...bar, rank, isTop: rank === 1 && bar.totalScore > 0, zIndex: bars.length - rank + 1 }
    })
    .sort((a, b) => orderOf(a.team) - orderOf(b.team))
}

/**
 * 得点のカウントアップの途中の値 (最初は速く、終わりに向けてゆっくり)
 * progress は 0〜1 の範囲に丸める。整数から整数へのときは、途中の値も整数にする
 */
export function interpolateScore(from: number, to: number, progress: number): number {
  const t = Math.min(Math.max(progress, 0), 1)
  if (t >= 1) return to
  const value = from + (to - from) * (1 - (1 - t) ** 3)
  return Number.isInteger(from) && Number.isInteger(to) ? Math.round(value) : value
}
