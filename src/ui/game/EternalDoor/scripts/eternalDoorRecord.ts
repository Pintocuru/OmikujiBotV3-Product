// products/src/ui/game/EternalDoor/scripts/eternalDoorRecord.ts
// 1 ゲームオーバーにつき 1 件を GameLog に保存する。
import { GameLogSchema, type GameDisplayType, type GameLogType, type StreamGameFileType } from '@/types/api'
import { generateId } from '@/types/core'
import { GAME_KEY } from './eternalDoorConstants'

/** console の GameLog での表示名と見出し */
export const ETERNAL_DOOR_GAME_LOG_DISPLAY: GameDisplayType = {
  label: '答えの見えるドアダッシュ',
  scoreLabel: '突破数',
}

export type EternalDoorRunRecord = { cleared: number; createdAt: number }

/** 1 回のプレイの記録(score = 突破数)。誰が押したかは分からないので、ユーザーは固定 */
export const buildRunLog = (cleared: number, now: number = Date.now()): GameLogType =>
  GameLogSchema.parse({
    id: generateId(),
    userId: GAME_KEY,
    userName: 'EternalDoor',
    score: cleared,
    item: String(cleared),
    createdAt: now,
  })

/** 1 配信ぶんのファイルから、このゲームの最高記録を取り出す(無ければ 0) */
export const bestScoreOf = (file: StreamGameFileType | null): number => {
  const logs = file?.states[GAME_KEY]?.logs ?? []
  return logs.reduce((best, log) => Math.max(best, log.score), 0)
}

/** 1 配信ぶんのファイルから、ゲームオーバーごとの記録を取り出す */
export const recentRunsOf = (file: StreamGameFileType | null): EternalDoorRunRecord[] => {
  const logs = file?.states[GAME_KEY]?.logs ?? []
  return logs.map((log) => ({ cleared: log.score, createdAt: log.createdAt })).sort((a, b) => b.createdAt - a.createdAt)
}
