import { describe, expect, it } from 'vitest'
import {
  CUTIN_CROSS_SECONDS,
  CUTIN_FADE_SECONDS,
  CUTIN_TOTAL_SECONDS,
  cutinDirectionOf,
  cutinOf,
  cutinTierOf,
} from './cutin'
import type { OshikuraChainEvent } from './oshikuraChainEngine'

const score = (chain: number, pushDx = 1, heroCol = 0): OshikuraChainEvent => ({
  type: 'score',
  source: 'icon',
  userId: 'u1',
  userName: 'u1',
  seconds: 1,
  applied: 1,
  chain,
  chainTotal: 1,
  col: 0,
  row: 0,
  pushDx,
  pushDy: pushDx ? 0 : 1,
  heroCol,
  delaySeconds: 0,
})

describe('cutin', () => {
  it('4 連鎖では出ず、5 連鎖から、増えるたびに出る', () => {
    expect(cutinOf([score(4)], 9)).toBeNull()
    expect(cutinOf([score(5)], 9)?.chain).toBe(5)
    expect(cutinOf([score(6)], 9)?.chain).toBe(6)
  })

  it('一度に複数増えたときは最後の連鎖数で 1 回、新しい得点がなければ出ない', () => {
    expect(cutinOf([score(5), score(6), score(7)], 9)?.chain).toBe(7)
    expect(cutinOf([], 9)).toBeNull()
    expect(cutinOf([{ type: 'chainBreak', chain: 7, total: 10 }], 9)).toBeNull()
  })

  it('横押しは押した向き、縦押しは主人公の左右位置', () => {
    expect(cutinDirectionOf(1, 8, 9)).toBe('right')
    expect(cutinDirectionOf(-1, 0, 9)).toBe('left')
    expect(cutinDirectionOf(0, 0, 9)).toBe('right')
    expect(cutinDirectionOf(0, 4, 9)).toBe('right')
    expect(cutinDirectionOf(0, 5, 9)).toBe('left')
    expect(cutinDirectionOf(0, 3, 8)).toBe('right')
    expect(cutinDirectionOf(0, 4, 8)).toBe('left')
  })

  it('絵の段階と虹', () => {
    expect([5, 9, 10, 14, 15, 30].map(cutinTierOf)).toEqual([5, 5, 10, 10, 15, 15])
    expect(cutinOf([score(14)], 9)?.rainbow).toBe(false)
    expect(cutinOf([score(15)], 9)?.rainbow).toBe(true)
  })

  it('横切り 0.5 秒 + フェード 1 秒', () => {
    expect([CUTIN_CROSS_SECONDS, CUTIN_FADE_SECONDS, CUTIN_TOTAL_SECONDS]).toEqual([0.5, 1, 1.5])
  })
})
