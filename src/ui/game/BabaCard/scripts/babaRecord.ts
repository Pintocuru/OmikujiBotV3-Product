// products/src/ui/game/BabaCard/scripts/babaRecord.ts
// 敗北は GameLog に1件ずつ残し、通算はその件数で数える
import type { Member } from './babaGame'

export const GAME_KEY = 'babaCard'
export const BABA_CARD_GAME_LOG_DISPLAY = { label: 'ババ抜き敗北王決定戦', scoreLabel: '敗北' }

export type LossRecord = Member & { id: string; createdAt: number }
export type RankingRow = Member & { losses: number; latest: number }

export const buildRanking = (records: readonly LossRecord[]): RankingRow[] => {
  const unique = new Map(records.map((record) => [record.id, record]))
  const rows = new Map<string, RankingRow>()
  // 名前とアイコンは、新しい記録を優先する
  for (const record of [...unique.values()].sort((a, b) => a.createdAt - b.createdAt)) {
    const previous = rows.get(record.userId)
    rows.set(record.userId, {
      userId: record.userId,
      userName: record.userName,
      profileImage: record.profileImage || previous?.profileImage || '',
      losses: (previous?.losses ?? 0) + 1,
      latest: record.createdAt,
    })
  }
  return [...rows.values()].sort((a, b) => b.losses - a.losses || b.latest - a.latest)
}
