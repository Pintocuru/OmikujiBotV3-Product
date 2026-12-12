// products/src/console/game/OshikuraChain/scripts/autoComment.test.ts
import { describe, expect, it } from 'vitest'
import { collectAutoSpawns } from './autoComment'
import type { SpawnRequest } from './oshikuraChainEngine'

const make = (atSeconds: number): SpawnRequest => ({
  atSeconds,
  userId: 'auto',
  userName: 'auto',
  profileImage: '',
})

describe('collectAutoSpawns', () => {
  it('間隔どおりに作る', () => {
    const result = collectAutoSpawns(5, 16, 5, make)
    expect(result.spawns.map((s) => s.atSeconds)).toEqual([5, 10, 15])
    expect(result.nextAt).toBe(20)
  })

  it('フレームが粗くても、過ぎた分をまとめて間隔どおりに作る', () => {
    const result = collectAutoSpawns(5, 100, 5, make)
    expect(result.spawns).toHaveLength(20)
    expect(result.spawns[0].atSeconds).toBe(5)
    expect(result.spawns[19].atSeconds).toBe(100)
    expect(result.nextAt).toBe(105)
  })

  it('時刻が届いていなければ作らない', () => {
    const result = collectAutoSpawns(5, 4.9, 5, make)
    expect(result.spawns).toEqual([])
    expect(result.nextAt).toBe(5)
  })

  it('間隔が 0 以下なら作らない', () => {
    expect(collectAutoSpawns(5, 100, 0, make)).toEqual({ spawns: [], nextAt: 5 })
  })
})
