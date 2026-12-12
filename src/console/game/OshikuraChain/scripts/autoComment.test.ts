// products/src/console/game/OshikuraChain/scripts/autoComment.test.ts
import { describe, expect, it } from 'vitest'
import { autoWordCountAt, collectAutoSpawns } from './autoComment'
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

  it('1 回で複数件 (ことばだけの追加) を作れる', () => {
    const result = collectAutoSpawns(5, 5, 5, (atSeconds) => [make(atSeconds), { ...make(atSeconds), wordsOnly: true }])
    expect(result.spawns).toHaveLength(2)
    expect(result.spawns[1].wordsOnly).toBe(true)
  })
})

describe('autoWordCountAt', () => {
  it('まったりは 600 秒 (ヒート 3 倍) から 2 語、上限 2 語', () => {
    expect(autoWordCountAt(1, 0)).toBe(1)
    expect(autoWordCountAt(1, 599)).toBe(1)
    expect(autoWordCountAt(1, 600)).toBe(2)
    expect(autoWordCountAt(1, 3600)).toBe(2)
  })

  it('人気は 180 秒で 2 語、360 秒で 3 語', () => {
    expect(autoWordCountAt(2, 179)).toBe(1)
    expect(autoWordCountAt(2, 180)).toBe(2)
    expect(autoWordCountAt(2, 359)).toBe(2)
    expect(autoWordCountAt(2, 360)).toBe(3)
  })

  it('炎上は 60 秒で 2 語、180 秒で 3 語', () => {
    expect(autoWordCountAt(3, 59)).toBe(1)
    expect(autoWordCountAt(3, 60)).toBe(2)
    expect(autoWordCountAt(3, 180)).toBe(3)
  })
})
