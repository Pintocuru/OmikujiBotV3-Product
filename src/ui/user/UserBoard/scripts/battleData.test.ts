// products/src/ui/user/UserBoard/scripts/battleData.test.ts
import { describe, expect, it } from 'vitest'
import { BATTLE_TEAMS, buildBattle } from './battleData'

const [LEFT, RIGHT] = BATTLE_TEAMS

describe('buildBattle', () => {
  it('両方 0 点 (得点なし) なら、境界線は中央', () => {
    expect(buildBattle({}).boundary).toBe(50)
    expect(buildBattle({ [LEFT]: 0, [RIGHT]: 0 }).lead).toBe(0)
  })

  it('同点なら、境界線は中央', () => {
    expect(buildBattle({ [LEFT]: 80, [RIGHT]: 80 }).boundary).toBe(50)
  })

  it('左が優勢なら右へ、右が優勢なら左へ寄る', () => {
    expect(buildBattle({ [LEFT]: 10, [RIGHT]: 5 }).boundary).toBeGreaterThan(50)
    expect(buildBattle({ [LEFT]: 5, [RIGHT]: 10 }).boundary).toBeLessThan(50)
  })

  it('差が大きいほど極端: 3 対 1 は、素の割合 (75%) より先まで寄る', () => {
    expect(buildBattle({ [LEFT]: 3, [RIGHT]: 1 }).boundary).toBeGreaterThan(75)
  })

  it('片方だけ得点があっても、端の余白 (6%) は残る', () => {
    expect(buildBattle({ [LEFT]: 100, [RIGHT]: 0 }).boundary).toBeCloseTo(94)
    expect(buildBattle({ [LEFT]: 0, [RIGHT]: 100 }).boundary).toBeCloseTo(6)
  })

  it('マイナスは 0 点として計算し、表示用の得点はそのまま返す', () => {
    const state = buildBattle({ [LEFT]: -10, [RIGHT]: 5 })
    expect(state.boundary).toBeCloseTo(6)
    expect(state.leftScore).toBe(-10)
  })
})
