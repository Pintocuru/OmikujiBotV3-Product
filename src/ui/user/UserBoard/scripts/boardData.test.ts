// products/src/ui/user/UserBoard/scripts/boardData.test.ts
import { describe, expect, it } from 'vitest'
import { TEAM_COLOR_ORDER, type UserStatsRecord } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import {
  buildPlaceholderRanks,
  buildPodium,
  buildPreviewUsers,
  buildRanking,
  buildTeamBars,
  formatScore,
  formatShare,
  pickAvatarMembers,
  scoreFontClass,
  selectRankingRows,
  showSegmentScore,
} from './boardData'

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

describe('selectRankingRows', () => {
  const all = buildRanking([user('a', 5), user('b', 4), user('c', 3), user('d', 2)], Number.POSITIVE_INFINITY)

  it('先頭 limit 件を返す', () => {
    expect(selectRankingRows(all, 2).map((r) => r.user.userId)).toEqual(['a', 'b'])
  })

  it('圏内の優勝者は、追加しない', () => {
    expect(selectRankingRows(all, 2, 'b').map((r) => r.user.userId)).toEqual(['a', 'b'])
  })

  it('圏外の優勝者は、実際の順位のまま末尾に追加する', () => {
    const rows = selectRankingRows(all, 2, 'd')
    expect(rows.map((r) => [r.user.userId, r.rank])).toEqual([
      ['a', 1],
      ['b', 2],
      ['d', 4],
    ])
  })

  it('名簿にいない優勝者・null・undefined は無視する', () => {
    expect(selectRankingRows(all, 2, 'zzz')).toHaveLength(2)
    expect(selectRankingRows(all, 2, null)).toHaveLength(2)
    expect(selectRankingRows(all, 2, undefined)).toHaveLength(2)
  })

  it('ユーザーが limit 未満なら、あるだけ返す', () => {
    expect(selectRankingRows(all, 10)).toHaveLength(4)
  })
})

describe('buildPlaceholderRanks', () => {
  it('実ユーザーの続きの番号で、limit まで補う', () => {
    expect(buildPlaceholderRanks(3, 6)).toEqual([4, 5, 6])
    expect(buildPlaceholderRanks(0, 3)).toEqual([1, 2, 3])
  })

  it('足りている (または超えている) ときは空', () => {
    expect(buildPlaceholderRanks(5, 5)).toEqual([])
    expect(buildPlaceholderRanks(6, 5)).toEqual([])
  })
})

describe('buildPodium', () => {
  const rank = (users: UserStatsRecord[], limit = 3, winner?: string) =>
    selectRankingRows(buildRanking(users, Number.POSITIVE_INFINITY), limit, winner)

  it('左から 2位・1位・3位の位置に並べる', () => {
    const { slots, extra } = buildPodium(rank([user('a', 5), user('b', 4), user('c', 3), user('d', 2)]))
    expect(slots.map((s) => [s.place, s.row?.user.userId])).toEqual([
      [2, 'b'],
      [1, 'a'],
      [3, 'c'],
    ])
    expect(extra).toBeNull()
  })

  it('同点でも位置は 1〜3 のまま、順位は同順位になる', () => {
    const { slots } = buildPodium(rank([user('a', 5), user('b', 5), user('c', 1)]))
    expect(slots.map((s) => [s.place, s.row?.rank])).toEqual([
      [2, 1],
      [1, 1],
      [3, 3],
    ])
  })

  it('ユーザーが 3 名未満なら、いない位置は null', () => {
    const { slots, extra } = buildPodium(rank([user('a', 5)]))
    expect(slots.map((s) => s.row?.user.userId ?? null)).toEqual([null, 'a', null])
    expect(extra).toBeNull()
  })

  it('圏外の優勝者は、実際の順位のまま extra に入る', () => {
    const { slots, extra } = buildPodium(rank([user('a', 5), user('b', 4), user('c', 3), user('d', 2)], 3, 'd'))
    expect(slots.map((s) => s.row?.user.userId)).toEqual(['b', 'a', 'c'])
    expect([extra?.user.userId, extra?.rank]).toEqual(['d', 4])
  })

  it('圏内の優勝者は、extra にしない', () => {
    expect(buildPodium(rank([user('a', 5), user('b', 4), user('c', 3), user('d', 2)], 3, 'c')).extra).toBeNull()
  })
})

describe('formatScore', () => {
  it('桁区切りで表記し、小数は 2 桁までにする', () => {
    expect(formatScore(1234567)).toBe('1,234,567')
    expect(formatScore(1.2345)).toBe('1.23')
    expect(formatScore(-5)).toBe('-5')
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
    const [bar] = buildTeamBars([user('1', 1, 'error', 'b'), user('2', 9, 'error', 'c'), user('3', 1, 'error', 'a')], 1)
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

  it('元の users を変更しない', () => {
    const users = [user('a', 1, 'error'), user('b', 2, 'error')]
    buildTeamBars(users, 2)
    expect(users.map((u) => u.userId)).toEqual(['a', 'b'])
  })
})

describe('formatShare / showSegmentScore', () => {
  it('小数第 1 位までの % 表記にする', () => {
    expect(formatShare(0.375)).toBe('37.5%')
    expect(formatShare(0)).toBe('0.0%')
    expect(formatShare(1)).toBe('100.0%')
    expect(formatShare(1 / 3)).toBe('33.3%')
  })

  it('割合が小さい区間は、区間内の得点表示を省く', () => {
    expect(showSegmentScore(0.5)).toBe(true)
    expect(showSegmentScore(0.15)).toBe(true)
    expect(showSegmentScore(0.14)).toBe(false)
    expect(showSegmentScore(0)).toBe(false)
  })
})

describe('scoreFontClass', () => {
  it('文字数の境界 (4/5/6/7/8/9) で、段階的に小さくなる', () => {
    expect(scoreFontClass('1,234')).toBe('text-3xl') // 5
    expect(scoreFontClass('1234')).toBe('text-4xl') // 4
    expect(scoreFontClass('123,45')).toBe('text-3xl') // 6
    expect(scoreFontClass('1234,56')).toBe('text-2xl') // 7
    expect(scoreFontClass('1234,567')).toBe('text-2xl') // 8
    expect(scoreFontClass('1234,5678')).toBe('text-xl') // 9
  })

  it('10,000 / 100,000 / 1,000,000 は、段階が下がる', () => {
    expect(scoreFontClass('10,000')).toBe('text-3xl')
    expect(scoreFontClass('100,000')).toBe('text-2xl')
    expect(scoreFontClass('1,000,000')).toBe('text-xl')
  })

  it('0 や短い数は最大サイズ。マイナス記号も文字数に含める', () => {
    expect(scoreFontClass('0')).toBe('text-4xl')
    expect(scoreFontClass('-999')).toBe('text-4xl')
    expect(scoreFontClass('-1,000')).toBe('text-3xl')
  })
})

describe('pickAvatarMembers', () => {
  const members = Array.from({ length: 11 }, (_, i) => user(`u${i}`))

  it('9 人以上は、先頭 8 人と +N', () => {
    const { shown, rest } = pickAvatarMembers(members)
    expect(shown.map((m) => m.userId)).toEqual(members.slice(0, 8).map((m) => m.userId))
    expect(rest).toBe(3)
  })

  it('8 人以下は、全員を表示して +N なし', () => {
    expect(pickAvatarMembers(members.slice(0, 8))).toEqual({ shown: members.slice(0, 8), rest: 0 })
    expect(pickAvatarMembers([])).toEqual({ shown: [], rest: 0 })
  })

  it('max を指定できる', () => {
    expect(pickAvatarMembers(members, 2).rest).toBe(9)
  })
})

describe('buildPreviewUsers', () => {
  it('8 チームにメンバーが割り当てられ、teamCount 8 で 8 件になる', () => {
    const bars = buildTeamBars(buildPreviewUsers(), 8)
    expect(bars).toHaveLength(8)
    expect(bars.every((b) => b.memberCount > 0)).toBe(true)
  })

  it('指定したチーム数だけ、TEAM_COLOR_ORDER の先頭色に割り当てる', () => {
    const users = buildPreviewUsers(2)
    expect(new Set(users.map((u) => u.team))).toEqual(new Set(TEAM_COLOR_ORDER.slice(0, 2)))
    expect(buildTeamBars(users, 2)).toHaveLength(2)
  })

  it('チーム数 0 では全員チームなし。範囲外の数は 0〜8 に丸める', () => {
    expect(buildPreviewUsers(0).every((u) => u.team === null)).toBe(true)
    expect(new Set(buildPreviewUsers(99).map((u) => u.team))).toEqual(new Set(TEAM_COLOR_ORDER))
  })
})

describe('buildTeamBars: チーム自体の得点 (teamScores)', () => {
  it('チーム合計はメンバーの合計 + チーム得点になる', () => {
    const bars = buildTeamBars([user('a', 120, 'success')], 2, [], { success: 30 })
    expect(bars.find((b) => b.team === 'success')?.totalScore).toBe(150)
  })

  it('メンバーがいなくてもチーム得点のあるチームは表示され、割合にも入る', () => {
    const bars = buildTeamBars([user('a', 10, 'error')], 1, [], { success: 30 })
    const success = bars.find((b) => b.team === 'success')
    expect(success?.totalScore).toBe(30)
    expect(success?.memberCount).toBe(0)
    expect(success?.share).toBeCloseTo(30 / 40)
  })
})
