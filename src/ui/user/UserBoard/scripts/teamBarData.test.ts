// products/src/ui/user/UserBoard/scripts/teamBarData.test.ts
import { describe, expect, it } from 'vitest'
import { TEAM_COLOR_ORDER, type UserStatsRecord } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import { buildTeamBars } from '@/ui/user/UserBoard/scripts/boardData'
import { buildTeamBarSegments, interpolateScore } from './teamBarData'

const user = (userId: string, score: number, team: DaisyUIColorType): UserStatsRecord =>
  ({ userId, userName: userId, score, team }) as UserStatsRecord

const [t0, t1, t2] = TEAM_COLOR_ORDER

describe('buildTeamBarSegments', () => {
  it('並びは TEAM_COLOR_ORDER の順 (得点順ではない)', () => {
    const bars = buildTeamBars([user('a', 1, t0), user('b', 9, t1), user('c', 5, t2)], 3)
    const segments = buildTeamBarSegments(bars)
    expect(segments.map((s) => s.team)).toEqual([t0, t1, t2])
    expect(segments.map((s) => s.rank)).toEqual([3, 1, 2])
  })

  it('順位が高いほど zIndex が大きい', () => {
    const bars = buildTeamBars([user('a', 1, t0), user('b', 9, t1), user('c', 5, t2)], 3)
    expect(buildTeamBarSegments(bars).map((s) => s.zIndex)).toEqual([1, 3, 2])
  })

  it('同点は同順位 (1, 1, 3) で、1 位は全員が対象', () => {
    const bars = buildTeamBars([user('a', 5, t0), user('b', 5, t1), user('c', 1, t2)], 3)
    const segments = buildTeamBarSegments(bars)
    expect(segments.map((s) => s.rank)).toEqual([1, 1, 3])
    expect(segments.map((s) => s.zIndex)).toEqual([3, 3, 1])
    expect(segments.map((s) => s.isTop)).toEqual([true, true, false])
  })

  it('全チーム 0 点のときは、1 位なし', () => {
    const segments = buildTeamBarSegments(buildTeamBars([], 3))
    expect(segments.every((s) => !s.isTop)).toBe(true)
  })

  it('1 位の得点が 0 以下なら、1 位なし', () => {
    const bars = buildTeamBars([user('a', -5, t0), user('b', -9, t1)], 2)
    expect(buildTeamBarSegments(bars).every((s) => !s.isTop)).toBe(true)
  })

  it('チームがないときは空', () => {
    expect(buildTeamBarSegments([])).toEqual([])
  })
})

describe('interpolateScore', () => {
  it('開始は from、終了は to', () => {
    expect(interpolateScore(10, 50, 0)).toBe(10)
    expect(interpolateScore(10, 50, 1)).toBe(50)
  })

  it('progress は 0〜1 に丸める', () => {
    expect(interpolateScore(10, 50, -1)).toBe(10)
    expect(interpolateScore(10, 50, 2)).toBe(50)
  })

  it('整数同士は途中も整数、減点でも動く', () => {
    expect(Number.isInteger(interpolateScore(0, 7, 0.33))).toBe(true)
    const mid = interpolateScore(100, 0, 0.5)
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(100)
  })

  it('小数が絡むときは、途中も小数のまま', () => {
    expect(interpolateScore(0, 1.5, 0.5)).not.toBe(Math.round(interpolateScore(0, 1.5, 0.5)))
  })
})
