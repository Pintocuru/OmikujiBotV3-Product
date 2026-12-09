// products/src/ui/game/GameRanking/scripts/buildRankingRows.test.ts
import { describe, it, expect, vi } from 'vitest'

// DiceBear の生成を避ける(アイコン URL の取得元だけ確認できればよい)
vi.mock('@/common/DiceBear/getAvatarUrl', () => ({
  getAvatarUrl: (name: string) => `avatar:${name}`,
}))

import { buildRankingRows } from './buildRankingRows'
import type { BotMessageRankingType } from '@/types/generator'
import type { GameRankingType } from '@/types/ui'

type MsgInit = {
  id: string
  score: number
  timestamp: number
  userName?: string
  listName?: string
  scoreText?: string
  symbol?: string
  profileImage?: string
}

const msg = (init: MsgInit) =>
  ({
    id: init.id,
    user: {
      userId: `u-${init.id}`,
      userName: init.userName ?? `name-${init.id}`,
      profileImage: init.profileImage,
      timestamp: init.timestamp,
    },
    slots: {
      listName: init.listName ?? '',
      symbol: init.symbol ?? '',
      scoreText: init.scoreText ?? '',
      score: init.score,
    },
  }) as unknown as BotMessageRankingType

const settings = (patch: Partial<GameRankingType> = {}) =>
  ({ sortOrder: 'new', limit: 5, uniqueUser: false, ...patch }) as GameRankingType

const ids = (rows: { key: string }[]) => rows.map((r) => r.key.replace(/-\d+$/, ''))

describe('buildRankingRows', () => {
  const data = [
    msg({ id: 'a', score: 10, timestamp: 100 }),
    msg({ id: 'b', score: 30, timestamp: 200 }),
    msg({ id: 'c', score: 30, timestamp: 300 }),
    msg({ id: 'd', score: 5, timestamp: 400 }),
  ]

  it('high は score 降順で、同点は timestamp 降順', () => {
    expect(ids(buildRankingRows(data, settings({ sortOrder: 'high' })))).toEqual(['c', 'b', 'a', 'd'])
  })

  it('low は score 昇順で、同点は timestamp 降順', () => {
    expect(ids(buildRankingRows(data, settings({ sortOrder: 'low' })))).toEqual(['d', 'a', 'c', 'b'])
  })

  it('new は timestamp 降順', () => {
    expect(ids(buildRankingRows(data, settings({ sortOrder: 'new' })))).toEqual(['d', 'c', 'b', 'a'])
  })

  it('元の配列の並びを変更しない', () => {
    const copy = [...data]
    buildRankingRows(data, settings({ sortOrder: 'high' }))
    expect(data).toEqual(copy)
  })

  it('limit で切り捨てる(並び替えの後)', () => {
    const rows = buildRankingRows(data, settings({ sortOrder: 'high', limit: 2 }))
    expect(ids(rows)).toEqual(['c', 'b'])
  })

  it('記録が limit 未満のときは placeholder で埋めない', () => {
    const rows = buildRankingRows(data, settings({ limit: 20 }))
    expect(rows).toHaveLength(4)
    expect(rows.every((r) => !r.placeholder)).toBe(true)
  })

  it('記録が 0 件のときは limit 件の placeholder になる', () => {
    for (const limit of [1, 5, 20]) {
      const rows = buildRankingRows([], settings({ limit }))
      expect(rows).toHaveLength(limit)
      for (const row of rows) {
        expect(row).toMatchObject({ name: '---', score: '---', symbol: '', iconUrl: '', placeholder: true })
      }
      expect(new Set(rows.map((r) => r.key)).size).toBe(limit)
    }
  })

  it('表示名は listName → userName → Anonymous の順', () => {
    const rows = buildRankingRows(
      [
        msg({ id: '1', score: 1, timestamp: 3, listName: 'リスト名', userName: 'ユーザー名' }),
        msg({ id: '2', score: 1, timestamp: 2, userName: 'ユーザー名' }),
        msg({ id: '3', score: 1, timestamp: 1, userName: '' }),
      ],
      settings()
    )
    expect(rows.map((r) => r.name)).toEqual(['リスト名', 'ユーザー名', 'Anonymous'])
  })

  it('scoreText があればそれを、なければ score を使う', () => {
    const rows = buildRankingRows(
      [msg({ id: '1', score: 30, timestamp: 2, scoreText: '大吉' }), msg({ id: '2', score: 0, timestamp: 1 })],
      settings()
    )
    expect(rows.map((r) => r.score)).toEqual(['大吉', 0])
  })

  it('アイコンは profileImage、なければ生成アイコン', () => {
    const rows = buildRankingRows(
      [
        msg({ id: '1', score: 1, timestamp: 2, profileImage: 'https://example.com/a.png' }),
        msg({ id: '2', score: 1, timestamp: 1, userName: 'bob' }),
      ],
      settings()
    )
    expect(rows.map((r) => r.iconUrl)).toEqual(['https://example.com/a.png', 'avatar:bob'])
  })
})
