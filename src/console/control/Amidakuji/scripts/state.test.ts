// products/src/console/control/Amidakuji/scripts/state.test.ts
import { describe, expect, it } from 'vitest'
import { AmidakujiStateSchema } from '@product/types/ui'
import { LIVE_STATE_MAX_VALUE_BYTES } from '@product/types/api'
import { buildAmidakujiState } from './state'

const players = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `user-${i}`,
    name: `ユーザー${i}`,
    avatarUrl: `https://example.com/${i}.png`,
  }))

describe('buildAmidakujiState', () => {
  it('募集中は、参加者を載せ、結果は載せない', () => {
    const state = buildAmidakujiState({ sessionId: 's1', componentId: 'topStars', players: players(3) })
    expect(AmidakujiStateSchema.parse(state)).toMatchObject({
      status: 'recruiting',
      participantCount: 3,
      participants: [{ userId: 'user-0', name: 'ユーザー0' }, {}, {}],
    })
    expect(state.result).toBeUndefined()
  })

  it('確定後は、当選者を順位順に載せ、参加者は載せない', () => {
    const list = players(4)
    const state = buildAmidakujiState({
      sessionId: 's1',
      componentId: 'topStars',
      players: list,
      result: {
        drawId: 'd1',
        winners: [
          { player: list[2], prize: 'パジェロ' },
          { player: list[0], prize: 'たわし' },
        ],
      },
    })
    const parsed = AmidakujiStateSchema.parse(state)
    expect(parsed.status).toBe('drawn')
    expect(parsed.participants).toEqual([])
    expect(parsed.participantCount).toBe(4)
    expect(parsed.result?.winners.map((w) => [w.userId, w.prize])).toEqual([
      ['user-2', 'パジェロ'],
      ['user-0', 'たわし'],
    ])
  })

  it('長すぎる項目は切り詰め、画像データ(data:)や長い URL は送らない', () => {
    const state = buildAmidakujiState({
      sessionId: 's1',
      componentId: 'topStars',
      players: [
        { id: 'a'.repeat(150), name: 'n'.repeat(100), avatarUrl: 'data:image/png;base64,AAAA' },
        { id: 'b', name: 'b', avatarUrl: 'https://example.com/' + 'x'.repeat(400) },
      ],
    })
    const parsed = AmidakujiStateSchema.parse(state)
    expect(parsed.participants[0].userId).toHaveLength(100)
    expect(parsed.participants[0].name).toHaveLength(40)
    expect(parsed.participants[0].iconUrl).toBeUndefined()
    expect(parsed.participants[1].iconUrl).toBeUndefined()
  })

  it('参加者が上限の 100 人でも、共有ステートのサイズ上限(64KB)に収まる', () => {
    const worst = Array.from({ length: 100 }, (_, i) => ({
      id: `${i}`.padEnd(100, 'a'),
      name: 'あ'.repeat(40),
      avatarUrl: 'https://example.com/' + 'x'.repeat(180),
    }))
    const recruiting = buildAmidakujiState({ sessionId: 's', componentId: 'topStars', players: worst })
    expect(Buffer.byteLength(JSON.stringify(recruiting), 'utf8')).toBeLessThanOrEqual(LIVE_STATE_MAX_VALUE_BYTES)

    const drawn = buildAmidakujiState({
      sessionId: 's',
      componentId: 'topStars',
      players: worst,
      result: { drawId: 'd', winners: worst.map((player) => ({ player, prize: 'あ'.repeat(40) })) },
    })
    expect(Buffer.byteLength(JSON.stringify(drawn), 'utf8')).toBeLessThanOrEqual(LIVE_STATE_MAX_VALUE_BYTES)
  })

  it('JSON を通しても、スキーマを満たす', () => {
    const state = buildAmidakujiState({ sessionId: 's', componentId: 'topStars', players: players(2) })
    expect(AmidakujiStateSchema.safeParse(JSON.parse(JSON.stringify(state))).success).toBe(true)
  })
})
