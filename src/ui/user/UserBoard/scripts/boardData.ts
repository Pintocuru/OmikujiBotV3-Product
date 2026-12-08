// products/src/ui/user/UserBoard/scripts/boardData.ts
// ユーザーボードの表示データを作る (純粋関数)
import { generateDummyUserStats } from '@/common/MockUser'
import { TEAM_COLOR_ORDER, type TeamScoresType, type UserStatsRecord } from '@/types/api'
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

/**
 * 表示する行を決める: 先頭 limit 件。winnerUserId のユーザーが圏外なら、その行を末尾に追加する (実際の順位のまま)
 * rows は buildRanking の結果 (切り捨てなし) を渡す
 */
export function selectRankingRows(rows: RankingRow[], limit: number, winnerUserId?: string | null): RankingRow[] {
  const shown = rows.slice(0, Math.max(limit, 0))
  if (!winnerUserId || shown.some((row) => row.user.userId === winnerUserId)) return shown
  const winner = rows.find((row) => row.user.userId === winnerUserId)
  return winner ? [...shown, winner] : shown
}

/** 実ユーザーの行が limit に足りない分のプレースホルダの順位 (実ユーザーの続きの番号) */
export function buildPlaceholderRanks(rowCount: number, limit: number): number[] {
  return Array.from({ length: Math.max(limit - rowCount, 0) }, (_, index) => rowCount + index + 1)
}

/** 個人の得点の表記 (桁区切り。小数は 2 桁まで) */
export const formatScore = (score: number): string => score.toLocaleString('ja-JP', { maximumFractionDigits: 2 })

/** 表彰台に立つ人数 */
export const PODIUM_SIZE = 3

export interface PodiumSlot {
  place: number // 表彰台の位置 (1 = 中央)。同点でも位置は 1〜3 で、実際の順位は row.rank
  row: RankingRow | null // ユーザーがいない位置は null
}

/**
 * 表彰台の並び: 左から 2 位・1 位・3 位の位置
 * rows は selectRankingRows(…, PODIUM_SIZE, winnerUserId) の結果 (先頭 3 件が表彰台、4 件目は圏外の優勝者 = extra)
 */
export function buildPodium(rows: RankingRow[]): { slots: PodiumSlot[]; extra: RankingRow | null } {
  const slots = [2, 1, 3].map((place) => ({ place, row: rows[place - 1] ?? null }))
  return { slots, extra: rows[PODIUM_SIZE] ?? null }
}

export interface TeamBar {
  team: DaisyUIColorType
  totalScore: number
  memberCount: number
  members: UserStatsRecord[] // 得点の高い順、同点は名前順
  share: number // 全チーム合計に対する割合。0 〜 1 (合計のマイナスは 0 として計算。全チーム 0 なら等分)
}

/**
 * チーム合計: 表示するチームごとに、所属ユーザーの得点とチーム自体の得点 (teamScores) を足す
 * (コンソールのチーム合計と同じ定義。チーム得点だけのチームも表示チームに入る)
 * teamCount はサーバーのチーム数 (コンソールのチーム設定)。表示チーム = TEAM_COLOR_ORDER の先頭 teamCount 色 +
 * メンバーがいる色 + チーム得点がある色 + extraTeams (範囲外でも実データのあるチームは消さない)
 * 並びは合計が高い順 (同点は TEAM_COLOR_ORDER の順)
 */
export function buildTeamBars(
  users: UserStatsRecord[],
  teamCount: number,
  extraTeams: readonly DaisyUIColorType[] = [],
  teamScores: TeamScoresType = {}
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
  for (const team of Object.keys(teamScores) as DaisyUIColorType[]) teams.add(team)
  const bars = [...teams].map((team) => {
    const members = [...(membersOf.get(team) ?? [])].sort((a, b) => b.score - a.score || byName(a, b))
    return {
      team,
      totalScore: members.reduce((sum, user) => sum + user.score, 0) + (teamScores[team] ?? 0),
      memberCount: members.length,
      members,
    }
  })
  bars.sort((a, b) => b.totalScore - a.totalScore || orderOf(a.team) - orderOf(b.team))

  const positiveSum = bars.reduce((sum, bar) => sum + Math.max(bar.totalScore, 0), 0)
  return bars.map((bar) => ({
    ...bar,
    share: positiveSum > 0 ? Math.max(bar.totalScore, 0) / positiveSum : 1 / bars.length,
  }))
}

/** 積み上げバーの区間の最小幅 (%)。得点 0 のチームも、存在が分かるようにする */
export const SEGMENT_MIN_WIDTH_PERCENT = 6
/** 区間内に得点を出す最小の割合。これ未満は、区間内表示を省いて一覧で見せる */
export const SEGMENT_LABEL_MIN_SHARE = 0.15

/** 割合 (0〜1) を、小数第 1 位までの % 表記にする (例: 0.375 → 37.5%) */
export function formatShare(share: number): string {
  return `${(share * 100).toFixed(1)}%`
}

/** 区間内に得点を表示できる幅があるか */
export const showSegmentScore = (share: number): boolean => share >= SEGMENT_LABEL_MIN_SHARE

/** teamScore の得点の文字サイズ: 整形済みの文字列 (桁区切り込み) が長いほど、段階的に小さくする */
export function scoreFontClass(formatted: string): string {
  const length = formatted.length
  if (length <= 4) return 'text-4xl'
  if (length <= 6) return 'text-3xl'
  if (length <= 8) return 'text-2xl'
  return 'text-xl'
}

/** teamScore のメンバーアイコンの最大表示数 */
export const MAX_MEMBER_AVATARS = 8

/** メンバーのアイコン表示: 先頭 max 人 (members の順) と、超えた人数 (+N 用) */
export function pickAvatarMembers(
  members: UserStatsRecord[],
  max: number = MAX_MEMBER_AVATARS
): { shown: UserStatsRecord[]; rest: number } {
  const shown = members.slice(0, Math.max(max, 0))
  return { shown, rest: members.length - shown.length }
}

/**
 * 設定画面のプレビュー用のダミー (実際の配信では使わない)
 * 本体の MockUser で統計情報を生成し、TEAM_COLOR_ORDER の先頭 teamCount チームに均等に割り当てる
 * (teamCount はプレビュー用の数で、本番のチーム数はサーバーのチーム設定が決める。0 のときは全員チームなし)
 */
export function buildPreviewUsers(teamCount = TEAM_COLOR_ORDER.length): UserStatsRecord[] {
  const count = Math.min(Math.max(Math.trunc(teamCount) || 0, 0), TEAM_COLOR_ORDER.length)
  const previewTeams = TEAM_COLOR_ORDER.slice(0, count)
  const membersPerTeam = 12
  const users = generateDummyUserStats(Math.max(previewTeams.length, 1) * membersPerTeam)

  return users.map((user, index) => ({
    ...user,
    team: previewTeams[Math.floor(index / membersPerTeam)] ?? null,
  }))
}
