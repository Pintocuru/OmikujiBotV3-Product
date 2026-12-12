// products/src/console/game/OshikuraChain/scripts/wordPlacement.test.ts
import { describe, expect, it } from 'vitest'
import { pickWordCell, type Cell } from './wordPlacement'

/** 決まった値を順に返す乱数 (手順の確認用) */
const rngOf = (values: number[]) => {
  let i = 0
  return () => values[Math.min(i++, values.length - 1)]
}

const free: Cell[] = [
  { col: 0, row: 0 },
  { col: 4, row: 3 },
  { col: 6, row: 3 },
  { col: 9, row: 6 },
]

describe('pickWordCell', () => {
  it('確率に当たれば、アンカーの左右隣の空きマスから選ぶ', () => {
    // 判定 0.1 (< 0.75) → 候補 [(4,3),(6,3)] から 0.9 で 2 番目
    expect(pickWordCell(free, [{ col: 5, row: 3 }], 0.75, rngOf([0.1, 0.9]))).toEqual({ col: 6, row: 3 })
    expect(pickWordCell(free, [{ col: 5, row: 3 }], 0.75, rngOf([0.1, 0]))).toEqual({ col: 4, row: 3 })
  })

  it('確率に外れたら、空きマスのランダム', () => {
    expect(pickWordCell(free, [{ col: 5, row: 3 }], 0.75, rngOf([0.9, 0]))).toEqual({ col: 0, row: 0 })
  })

  it('隣が空いていなければ、空きマスのランダムに落ちる', () => {
    expect(pickWordCell(free, [{ col: 2, row: 5 }], 0.75, rngOf([0.1, 0.99]))).toEqual({ col: 9, row: 6 })
  })

  it('アンカーが複数あれば、すべての候補から選ぶ (重複は除く)', () => {
    const anchors = [
      { col: 5, row: 3 },
      { col: 7, row: 3 },
    ]
    // 候補は (4,3),(6,3) の 2 つ ((6,3) は両方のアンカーの隣だが 1 回だけ)
    expect(pickWordCell(free, anchors, 0.75, rngOf([0.1, 0.6]))).toEqual({ col: 6, row: 3 })
  })

  it('確率 0 (炎上) やアンカーなしでは、横並びを狙わない', () => {
    expect(pickWordCell(free, [{ col: 5, row: 3 }], 0, rngOf([0]))).toEqual({ col: 0, row: 0 })
    expect(pickWordCell(free, [], 0.75, rngOf([0.99]))).toEqual({ col: 9, row: 6 })
  })

  it('空きマスがなければ null', () => {
    expect(pickWordCell([], [{ col: 5, row: 3 }], 0.75, rngOf([0.1]))).toBeNull()
  })
})
