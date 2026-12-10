// products/src/ui/user/UserBoard/scripts/laneData.ts
// motif セット (ekiden / zabuton) の「1 ユーザー = 1 レーン」の並びを作る (純粋関数)
import type { UserStatsRecord } from '@/types/api'
import { buildPlaceholderRanks, buildRanking, selectRankingRows } from '@/ui/user/UserBoard/scripts/boardData'

export interface Lane {
  key: string // v-for のキー (ユーザーなしのレーンは empty-<順位>)
  rank: number
  user: UserStatsRecord | null // ユーザーがいないレーンは null
}

/** motif (ekiden / zabuton) のレーン数。足りない分は空きレーンで幅を確保する */
export const LANE_LIMIT = 10

/**
 * 順位順のレーン: 先頭 limit 件 (圏外の優勝者は、実際の順位のまま末尾に追加) + 足りない分の空きレーン
 * 並べる向きは、呼び出し側 (コンポーネント) で決める (ekiden は先頭が右、zabuton は先頭が左)
 */
export function buildLanes(users: UserStatsRecord[], limit: number, winnerUserId?: string | null): Lane[] {
  const rows = selectRankingRows(buildRanking(users, Number.POSITIVE_INFINITY), limit, winnerUserId)
  const lanes: Lane[] = rows.map((row) => ({ key: row.user.userId, rank: row.rank, user: row.user }))
  for (const rank of buildPlaceholderRanks(rows.length, limit)) lanes.push({ key: `empty-${rank}`, rank, user: null })
  return lanes
}

/** zabuton の座布団の枚数: 1 点 = 1 枚 (小数は切り捨て。0 点以下は積まない。上限なし) */
export const cushionCount = (score: number): number => Math.max(0, Math.floor(score))
