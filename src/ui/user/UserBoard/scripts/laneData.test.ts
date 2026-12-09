// products/src/ui/user/UserBoard/scripts/laneData.test.ts
import { describe, expect, it } from 'vitest'
import type { UserStatsRecord } from '@/types/api'
import { buildLanes, cushionCount } from './laneData'

const user = (userId: string, score = 0): UserStatsRecord => ({ userId, userName: userId, score }) as UserStatsRecord

describe('buildLanes', () => {
  const users = [user('a', 5), user('b', 4), user('c', 3), user('d', 2)]

  it('順位順に、先頭 limit 件のレーンを返す', () => {
    const lanes = buildLanes(users, 3)
    expect(lanes.map((l) => [l.key, l.rank])).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ])
  })

  it('ユーザーが limit に足りない分は、空きレーンで補う', () => {
    const lanes = buildLanes([user('a', 5)], 3)
    expect(lanes.map((l) => [l.key, l.rank, l.user?.userId ?? null])).toEqual([
      ['a', 1, 'a'],
      ['empty-2', 2, null],
      ['empty-3', 3, null],
    ])
  })

  it('圏外の優勝者は、実際の順位のまま末尾に追加し、空きレーンは補わない', () => {
    const lanes = buildLanes(users, 2, 'd')
    expect(lanes.map((l) => [l.key, l.rank])).toEqual([
      ['a', 1],
      ['b', 2],
      ['d', 4],
    ])
  })

  it('同点は同順位になる', () => {
    expect(buildLanes([user('a', 5), user('b', 5), user('c', 1)], 3).map((l) => l.rank)).toEqual([1, 1, 3])
  })
})

describe('cushionCount', () => {
  it('1 点 = 1 枚。小数は切り捨てる', () => {
    expect(cushionCount(0)).toBe(0)
    expect(cushionCount(7)).toBe(7)
    expect(cushionCount(7.9)).toBe(7)
  })

  it('0 点以下は積まない', () => {
    expect(cushionCount(-3)).toBe(0)
  })

  it('上限なく積む', () => {
    expect(cushionCount(100000)).toBe(100000)
  })
})
