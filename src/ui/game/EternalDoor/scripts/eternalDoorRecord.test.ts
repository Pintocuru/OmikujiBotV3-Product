// products/src/ui/game/EternalDoor/scripts/eternalDoorRecord.test.ts
import { describe, expect, it } from 'vitest'
import type { StreamGameFileType } from '@/types/api'
import { GAME_KEY } from './eternalDoorConstants'
import { bestScoreOf, recentRunsOf } from './eternalDoorRecord'

describe('EternalDoor records', () => {
  const file = {
    states: {
      [GAME_KEY]: {
        logs: [
          { score: 4, createdAt: 100 },
          { score: 0, createdAt: 300 },
          { score: 9, createdAt: 200 },
        ],
      },
    },
  } as unknown as StreamGameFileType

  it('最高記録を取り出す', () => {
    expect(bestScoreOf(file)).toBe(9)
  })

  it('ゲームオーバーごとの記録を新しい順に取り出す(0 枚も含む)', () => {
    expect(recentRunsOf(file)).toEqual([
      { cleared: 0, createdAt: 300 },
      { cleared: 9, createdAt: 200 },
      { cleared: 4, createdAt: 100 },
    ])
  })

  it('記録がない配信は空の履歴と 0 を返す', () => {
    expect(bestScoreOf(null)).toBe(0)
    expect(recentRunsOf(null)).toEqual([])
  })
})
