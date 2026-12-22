// products/src/console/control/ContestRank/scripts/rankResetLog.test.ts
import { describe, expect, it } from 'vitest'
import type { ContestRankSettings } from './contestRank'
import { resetRankUpdates } from './contestRank'
import { buildRankResetLogs } from './rankResetLog'

const settings: ContestRankSettings = {
  rule: null,
  rankKey: 'contestRank',
  answerKey: 'answer',
  showUnanswerable: false,
  ranks: [
    { name: '参加', answerable: false },
    { name: '普通', answerable: true },
    { name: '一流', answerable: true },
  ],
}
const user = (userId: string, tags: Record<string, string> = {}) => ({ userId, userName: `name-${userId}`, tags })

describe('buildRankResetLogs', () => {
  const users = [
    user('a', { contestRank: '一流' }),
    user('b', { contestRank: '参加' }),
    user('c', { contestRank: '消えたランク' }),
    user('d'),
  ]

  it('登録済みのランクにいた人を、1 人 1 件で記録する(順位は左端が 1)', () => {
    expect(buildRankResetLogs({ resetId: 'rr-1', users, settings, createdAt: 1000 })).toEqual([
      { id: 'rr-1:a', userId: 'a', userName: 'name-a', score: 3, item: '一流', createdAt: 1000 },
      { id: 'rr-1:b', userId: 'b', userName: 'name-b', score: 1, item: '参加', createdAt: 1000 },
    ])
  })

  it('リセットごとに ID が変わり、同じリセットの再送は同じ ID になる', () => {
    const first = buildRankResetLogs({ resetId: 'rr-1', users, settings, createdAt: 1 })
    const again = buildRankResetLogs({ resetId: 'rr-1', users, settings, createdAt: 2 })
    const other = buildRankResetLogs({ resetId: 'rr-2', users, settings, createdAt: 1 })
    expect(again.map((log) => log.id)).toEqual(first.map((log) => log.id))
    expect(other[0].id).not.toBe(first[0].id)
  })
})

describe('resetRankUpdates', () => {
  it('ランク Key に値のある全員の、ランク Key を空にする(回答には触れない)', () => {
    const users = [
      user('a', { contestRank: '一流', answer: '1' }),
      user('b', { contestRank: '' }),
      user('c', { contestRank: '消えたランク' }),
      user('d', { answer: '2' }),
    ]
    expect(resetRankUpdates(users, 'contestRank')).toEqual([
      { userId: 'a', setTag: { key: 'contestRank', value: '' } },
      { userId: 'c', setTag: { key: 'contestRank', value: '' } },
    ])
  })
})
