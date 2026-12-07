// products/src/ui/user/UserBoard/scripts/boardData.ts
// ユーザーボードの表示データを作る (純粋関数)
import { generateDummyUserStats } from '@/common/MockUser'
import { TEAM_COLOR_ORDER, type UserStatsRecord } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'

const byName = (a: UserStatsRecord, b: UserStatsRecord) => a.userName.localeCompare(b.userName, 'ja')

export interface RankingRow {
  rank: number
  user: UserStatsRecord
}

/**
 * 個人ランキング: 全ユーザー (0 点・マイナスを含む) を、得点の高い順に並べる
 * 同じ得点は同じ順位にする (1, 1, 3, ...)。行数を limit に揃える補完は、呼び出し側 (コンポーネント) で行う
 */
export function buildRanking(users: UserStatsRecord[], limit: number): RankingRow[] {
  const sorted = [...users].sort((a, b) => b.score - a.score || byName(a, b))

  const rows: RankingRow[] = []
  sorted.forEach((user, index) => {
    const previous = rows[index - 1]
    rows.push({ rank: previous && previous.user.score === user.score ? previous.rank : index + 1, user })
  })
  return rows.slice(0, limit)
}

export interface TeamBar {
  team: DaisyUIColorType
  totalScore: number
  memberCount: number
  members: UserStatsRecord[] // 得点の高い順、同点は名前順
  share: number // 全チーム合計に対する割合。0 〜 1 (合計のマイナスは 0 として計算。全チーム 0 なら等分)
  ratio: number // 一番高いチームを 1 としたときの比率 (バーの長さ)。0 〜 1 (分割3で削除予定)
}

/**
 * チーム合計: 表示するチームごとに、所属ユーザーの得点を足す
 * 表示チーム = TEAM_COLOR_ORDER の先頭 teamCount 色 + メンバーがいる色 + extraTeams (メンバー 0 人でも載せる)
 * 並びは合計が高い順 (同点は TEAM_COLOR_ORDER の順)
 */
export function buildTeamBars(
  users: UserStatsRecord[],
  teamCount: number,
  extraTeams: readonly DaisyUIColorType[] = []
): TeamBar[] {
  const count = Math.min(Math.max(Math.trunc(teamCount) || 0, 0), TEAM_COLOR_ORDER.length)
  const teams = new Set<DaisyUIColorType>([...TEAM_COLOR_ORDER.slice(0, count), ...extraTeams])
  const membersOf = new Map<DaisyUIColorType, UserStatsRecord[]>()
  for (const user of users) {
    if (user.team === null) continue
    teams.add(user.team)
    const list = membersOf.get(user.team) ?? []
    list.push(user)
    membersOf.set(user.team, list)
  }

  const orderOf = (team: DaisyUIColorType) => {
    const index = TEAM_COLOR_ORDER.indexOf(team)
    return index === -1 ? TEAM_COLOR_ORDER.length : index
  }
  const bars = [...teams].map((team) => {
    const members = [...(membersOf.get(team) ?? [])].sort((a, b) => b.score - a.score || byName(a, b))
    return {
      team,
      totalScore: members.reduce((sum, user) => sum + user.score, 0),
      memberCount: members.length,
      members,
    }
  })
  bars.sort((a, b) => b.totalScore - a.totalScore || orderOf(a.team) - orderOf(b.team))

  const positiveSum = bars.reduce((sum, bar) => sum + Math.max(bar.totalScore, 0), 0)
  const max = Math.max(...bars.map((b) => b.totalScore), 1)
  return bars.map((bar) => ({
    ...bar,
    share: positiveSum > 0 ? Math.max(bar.totalScore, 0) / positiveSum : 1 / bars.length,
    ratio: Math.max(Math.max(bar.totalScore, 0) / max, 0.03),
  }))
}

/**
 * 設定画面のプレビュー用のダミー (実際の配信では使わない)
 * 本体の MockUser で統計情報を生成し、8 チームに均等に割り当てる
 */
export function buildPreviewUsers(): UserStatsRecord[] {
  const previewTeams: DaisyUIColorType[] = [
    'primary',
    'secondary',
    'accent',
    'neutral',
    'info',
    'success',
    'warning',
    'error',
  ]
  const membersPerTeam = 12
  const users = generateDummyUserStats(previewTeams.length * membersPerTeam)

  return users.map((user, index) => ({
    ...user,
    team: previewTeams[Math.floor(index / membersPerTeam)],
  }))
}
