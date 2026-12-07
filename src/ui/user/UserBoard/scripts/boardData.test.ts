// products/src/ui/user/UserBoard/scripts/boardData.test.ts
import { describe, expect, it } from 'vitest'
import { TEAM_COLOR_ORDER, type UserStatsRecord } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import { buildPreviewUsers, buildRanking, buildTeamBars } from './boardData'

const user = (userId: string, score = 0, team: DaisyUIColorType | null = null, userName = userId): UserStatsRecord =>
  ({ userId, userName, score, team }) as UserStatsRecord

describe('buildRanking', () => {
  it('全員 0 点でも全ユーザーを含める', () => {
    const rows = buildRanking([user('a'), user('b')], 10)
    expect(rows.map((r) => r.user.userId)).toEqual(['a', 'b'])
    expect(rows.map((r) => r.rank)).toEqual([1, 1])
  })

  it('0 点・マイナスのユーザーも、得点の高い順に並ぶ', () => {
    const rows = buildRanking([user('a', -5), user('b', 0), user('c', 10)], 10)
    expect(rows.map((r) => r.user.userId)).toEqual(['c', 'b', 'a'])
  })

  it('同点は同順位 (1, 1, 3) で、同点内は名前順', () => {
    const rows = buildRanking([user('z', 5), user('a', 5), user('m', 1)], 10)
    expect(rows.map((r) => [r.user.userId, r.rank])).toEqual([
      ['a', 1],
      ['z', 1],
      ['m', 3],
    ])
  })

  it('limit 件で切り捨てる。ユーザーが足りなくても補完はしない', () => {
    expect(buildRanking([user('a', 3), user('b', 2), user('c', 1)], 2)).toHaveLength(2)
    expect(buildRanking([user('a', 3)], 5)).toHaveLength(1)
    expect(buildRanking([], 5)).toEqual([])
  })

  it('元の配列を変更しない', () => {
    const users = [user('a', 1), user('b', 3), user('c', 2)]
    buildRanking(users, 10)
    expect(users.map((u) => u.userId)).toEqual(['a', 'b', 'c'])
  })
})

describe('buildTeamBars', () => {
  it('ユーザー 0 件でも、teamCount 件を返す', () => {
    const bars = buildTeamBars([], 3)
    expect(bars.map((b) => b.team)).toEqual(TEAM_COLOR_ORDER.slice(0, 3))
    expect(bars.every((b) => b.totalScore === 0 && b.memberCount === 0 && b.members.length === 0)).toBe(true)
  })

  it('全員 0 点・チーム未割り当てでも、teamCount 件を返す', () => {
    const bars = buildTeamBars([user('a'), user('b')], 2)
    expect(bars).toHaveLength(2)
    expect(bars.map((b) => b.team)).toEqual(TEAM_COLOR_ORDER.slice(0, 2))
  })

  it('メンバーがいる色が teamCount の範囲外でも含まれる', () => {
    const bars = buildTeamBars([user('a', 1, 'neutral')], 2)
    expect(bars.map((b) => b.team)).toContain('neutral')
    expect(bars).toHaveLength(3)
    expect(bars.find((b) => b.team === 'neutral')?.memberCount).toBe(1)
  })

  it('teamCount は 0〜8 に丸める', () => {
    expect(buildTeamBars([], 99)).toHaveLength(8)
    expect(buildTeamBars([], -1)).toEqual([])
  })

  it('合計が高い順に並び、同点は TEAM_COLOR_ORDER の順', () => {
    const bars = buildTeamBars([user('a', 5, 'info'), user('b', 5, 'error'), user('c', 9, 'warning')], 3)
    expect(bars.map((b) => b.team)).toEqual(['warning', 'error', 'info'])
    const tie = buildTeamBars([], 3)
    expect(tie.map((b) => b.team)).toEqual(['error', 'info', 'warning'])
  })

  it('members は得点の高い順、同点は名前順', () => {
    const [bar] = buildTeamBars(
      [user('1', 1, 'error', 'b'), user('2', 9, 'error', 'c'), user('3', 1, 'error', 'a')],
      1
    )
    expect(bar.members.map((m) => m.userName)).toEqual(['c', 'a', 'b'])
    expect(bar.totalScore).toBe(11)
    expect(bar.memberCount).toBe(3)
  })

  it('share: 合計が 1 になる', () => {
    const bars = buildTeamBars([user('a', 3, 'error'), user('b', 1, 'info')], 2)
    expect(bars.reduce((sum, b) => sum + b.share, 0)).toBeCloseTo(1)
    expect(bars.find((b) => b.team === 'error')?.share).toBeCloseTo(0.75)
  })

  it('share: 全チーム 0 点は等分', () => {
    const bars = buildTeamBars([], 4)
    bars.forEach((b) => expect(b.share).toBeCloseTo(0.25))
  })

  it('share: マイナスの合計は 0 として計算する', () => {
    const bars = buildTeamBars([user('a', -10, 'error'), user('b', 4, 'info')], 2)
    expect(bars.find((b) => b.team === 'error')?.share).toBe(0)
    expect(bars.find((b) => b.team === 'info')?.share).toBe(1)
    expect(bars.find((b) => b.team === 'error')?.totalScore).toBe(-10)
  })

  it('share: 全チームがマイナスまたは 0 なら等分', () => {
    const bars = buildTeamBars([user('a', -3, 'error')], 2)
    bars.forEach((b) => expect(b.share).toBeCloseTo(0.5))
  })

  it('extraTeams (優勝チーム) は、メンバー 0 人でも含まれる', () => {
    const bars = buildTeamBars([], 2, ['accent'])
    expect(bars.map((b) => b.team)).toContain('accent')
    expect(bars).toHaveLength(3)
  })

  it('ratio: 最高チームを 1 とし、下限 0.03 (分割3で削除予定)', () => {
    const bars = buildTeamBars([user('a', 10, 'error'), user('b', 0, 'info')], 2)
    expect(bars[0].ratio).toBe(1)
    expect(bars[1].ratio).toBe(0.03)
  })

  it('元の users を変更しない', () => {
    const users = [user('a', 1, 'error'), user('b', 2, 'error')]
    buildTeamBars(users, 2)
    expect(users.map((u) => u.userId)).toEqual(['a', 'b'])
  })
})

describe('buildPreviewUsers', () => {
  it('8 チームにメンバーが割り当てられ、teamCount 8 で 8 件になる', () => {
    const bars = buildTeamBars(buildPreviewUsers(), 8)
    expect(bars).toHaveLength(8)
    expect(bars.every((b) => b.memberCount > 0)).toBe(true)
  })
})
