// products/src/console/control/ContestRank/scripts/rankResetLog.ts
// ランクのリセット前の状態を、ゲームログ (GameLog) に残す記録の組み立て (純粋関数)
import type { GameDisplayType, GameLogType, UserListItemType } from '@/types/api'
import { rankOf, type ContestRankSettings } from './contestRank'

/** ゲームログの eventKey (1 配信 = 1 ファイルの中の、この名前の GameState に残る) */
export const CONTEST_RANK_EVENT_KEY = 'contestRank'

/**
 * リセット前の状態を、ランクを持っていた(登録済みのランクにいた)ユーザー 1 人につき 1 件で作る
 * - score: 並び順の位置(左端が 1。右ほど大きい)
 * - item: リセット前のランク名
 * - id: リセットごとの ID + userId。同じ内容を再送しても、サーバーが二重に保存しない
 */
export const buildRankResetLogs = (input: {
  resetId: string
  users: readonly Pick<UserListItemType, 'userId' | 'userName' | 'tags'>[]
  settings: Pick<ContestRankSettings, 'rankKey' | 'ranks'>
  createdAt: number
}): GameLogType[] => {
  const position = new Map(input.settings.ranks.map((rank, index) => [rank.name, index + 1]))
  const logs: GameLogType[] = []
  for (const user of input.users) {
    const rank = rankOf(user, input.settings)
    if (!rank) continue
    logs.push({
      id: `${input.resetId}:${user.userId}`,
      userId: user.userId,
      userName: user.userName,
      score: position.get(rank.name) ?? 0,
      item: rank.name,
      createdAt: input.createdAt,
    })
  }
  return logs
}

/** ログの表示名と見出し (記録のたびに渡す。文字は、呼び出し側が現在の言語で用意する) */
export type RankResetLogDisplay = Required<Pick<GameDisplayType, 'label' | 'scoreLabel' | 'itemLabel'>>
