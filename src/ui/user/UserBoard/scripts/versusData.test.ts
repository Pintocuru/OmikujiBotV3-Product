// products/src/ui/user/UserBoard/scripts/versusData.test.ts
import { describe, expect, it } from 'vitest'
import { BATTLE_TEAMS } from '@/ui/user/UserBoard/scripts/battleData'
import { buildVersus } from './versusData'

const [LEFT, RIGHT] = BATTLE_TEAMS

describe('buildVersus', () => {
  it('得点なし・両方 0 点なら、両方満タンでリードなし', () => {
    const state = buildVersus({})
    expect(state.left.ratio).toBe(1)
    expect(state.right.ratio).toBe(1)
    expect(state.leader).toBeNull()
    expect(state.diff).toBe(0)
  })

  it('同点なら、両方満タン・ピンチなし', () => {
    const state = buildVersus({ [LEFT]: 50, [RIGHT]: 50 })
    expect(state.left.ratio).toBe(1)
    expect(state.right.ratio).toBe(1)
    expect(state.left.pinch || state.right.pinch).toBe(false)
  })

  it('リード側が満タンで、追う側は得点比だけ残る', () => {
    const state = buildVersus({ [LEFT]: 300, [RIGHT]: 120 })
    expect(state.leader).toBe('left')
    expect(state.left.ratio).toBe(1)
    expect(state.right.ratio).toBeCloseTo(0.4)
    expect(state.diff).toBe(180)
  })

  it('追う側の残量が 25% 未満になると、ピンチ (ちょうど 25% は含まない)', () => {
    expect(buildVersus({ [LEFT]: 100, [RIGHT]: 20 }).right.pinch).toBe(true)
    expect(buildVersus({ [LEFT]: 100, [RIGHT]: 25 }).right.pinch).toBe(false)
    expect(buildVersus({ [LEFT]: 100, [RIGHT]: 20 }).left.pinch).toBe(false)
  })

  it('マイナス得点は残量 0 として計算し、表示用の得点はそのまま返す', () => {
    const state = buildVersus({ [LEFT]: 100, [RIGHT]: -10 })
    expect(state.right.ratio).toBe(0)
    expect(state.right.score).toBe(-10)
    expect(state.right.pinch).toBe(true)
    expect(state.diff).toBe(110)
  })
})
