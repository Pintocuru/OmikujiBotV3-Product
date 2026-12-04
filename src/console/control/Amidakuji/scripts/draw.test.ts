// products/src/console/control/Amidakuji/scripts/draw.test.ts
import { describe, expect, it } from 'vitest'
import { drawWinners } from './draw'

/** 種つきの乱数 (mulberry32) */
const seeded = (seed: number) => {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `u${i}`, name: `User${i}` }))

describe('drawWinners', () => {
  it('当たりの合計個数と同じ人数が当選する', () => {
    const winners = drawWinners(
      players(10),
      [
        { id: '1', name: 'パジェロ', count: 1 },
        { id: '2', name: 'たわし', count: 3 },
      ],
      'はずれ',
      seeded(1)
    )
    expect(winners).toHaveLength(4)
    expect(winners.filter((w) => w.prize === 'パジェロ')).toHaveLength(1)
    expect(winners.filter((w) => w.prize === 'たわし')).toHaveLength(3)
  })

  it('同じ人が 2 回当選することはなく、当選者は参加者の中だけから出る', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const list = players(8)
      const winners = drawWinners(list, [{ id: '1', name: '当たり', count: 5 }], 'はずれ', seeded(seed))
      const ids = winners.map((w) => w.player.id)
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.every((id) => list.some((p) => p.id === id))).toBe(true)
    }
  })

  it('当たりが 0 個なら、当選者はいない', () => {
    expect(drawWinners(players(5), [{ id: '1', name: '当たり', count: 0 }], 'はずれ', seeded(1))).toEqual([])
  })

  it('当たりの合計が参加者数を超えると、例外になる', () => {
    expect(() => drawWinners(players(2), [{ id: '1', name: '当たり', count: 3 }], 'はずれ')).toThrow()
  })

  it('全員が当たりなら、全員が当選する', () => {
    const winners = drawWinners(players(4), [{ id: '1', name: '当たり', count: 4 }], 'はずれ', seeded(7))
    expect(winners.map((w) => w.player.id).sort()).toEqual(['u0', 'u1', 'u2', 'u3'])
  })

  it('順位(並び)も当選者もランダムで、種が同じなら再現する', () => {
    const prizes = [{ id: '1', name: '当たり', count: 3 }]
    const a = drawWinners(players(10), prizes, 'はずれ', seeded(42)).map((w) => w.player.id)
    const b = drawWinners(players(10), prizes, 'はずれ', seeded(42)).map((w) => w.player.id)
    expect(a).toEqual(b)

    const seen = new Set<string>()
    for (let seed = 1; seed <= 200; seed++) {
      seen.add(drawWinners(players(10), prizes, 'はずれ', seeded(seed))[0].player.id)
    }
    // 先頭 (1 位) が、特定の人に偏らない
    expect(seen.size).toBeGreaterThan(5)
  })

  it('参加者の配列を変更しない', () => {
    const list = players(6)
    const copy = list.map((p) => ({ ...p }))
    drawWinners(list, [{ id: '1', name: '当たり', count: 2 }], 'はずれ', seeded(3))
    expect(list).toEqual(copy)
  })
})
