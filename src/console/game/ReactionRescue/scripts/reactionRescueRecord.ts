// products/src/console/game/ReactionRescue/scripts/reactionRescueRecord.ts
// ゲームログ (GameLog) に残す記録の組み立て (純粋関数)
import type { GameLogType } from '@/types/api'
import type { GameState } from './reactionRescueEngine'

/** 記録の eventKey */
export const SCORE_EVENT_KEY = 'reactionRescue'
/** プレイヤー (配信者) は、ユーザーリストにいないので固定の ID で残す */
export const PLAYER_USER_ID = 'reaction-rescue-player'

/** 'mm:ss' */
export const formatClock = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds))
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

/**
 * スコア (累計得点) のログ (1 件)。耐久 (ライフ制) の結果
 * - score: 累計得点
 * - item: 'mm:ss' (言語に依存しない表記)
 * - id: ゲームごとの ID + プレイヤー。同じゲームを再送しても、サーバーが二重に保存しない
 */
export const buildScoreLog = (
  state: GameState,
  runId: string,
  playerName: string,
  createdAt: number = Date.now()
): GameLogType => ({
  id: `${runId}:${PLAYER_USER_ID}`,
  userId: PLAYER_USER_ID,
  userName: playerName,
  score: Math.round(state.score),
  item: formatClock(state.elapsed),
  createdAt,
})
