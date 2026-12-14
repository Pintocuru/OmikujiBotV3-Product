// products/src/ui/game/EternalDoor/scripts/eternalDoorRecord.ts
// 最高記録: GameLog に 1 回 1 件で保存し、起動時に過去の配信すべての記録から最大値を探す
import { GameLogSchema, type GameLogType, type StreamGameFileType } from '@/types/api'
import { generateId } from '@/types/core'
import { GAME_KEY } from './eternalDoorConstants'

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

/** 1 配信ぶんのファイルから、このゲームの最高の突破数を取り出す(無ければ 0) */
export const bestScoreOf = (file: StreamGameFileType | null): number => {
  const logs = file?.states[GAME_KEY]?.logs ?? []
  return logs.reduce((best, log) => Math.max(best, log.score), 0)
}
