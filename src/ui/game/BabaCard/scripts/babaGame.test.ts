// products/src/ui/game/BabaCard/scripts/babaGame.test.ts
import { describe, expect, it } from 'vitest'
import { BabaGame, discardPairs, type Member } from './babaGame'
import { buildRanking, type LossRecord } from './babaRecord'

const member = (n: number): Member => ({ userId: `u${n}`, userName: `user${n}`, profileImage: '' })
const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

const joined = (count: number, seed = 1) => {
  const game = new BabaGame(seeded(seed))
  for (let i = 0; i < count; i++) game.join(member(i))
  return game
}

const runToResult = (game: BabaGame) => {
  for (let i = 0; i < 20000 && game.phase !== 'result'; i++) game.step()
  expect(game.phase).toBe('result')
}

describe('BabaGame', () => {
  it('ペアは2枚ずつ捨てる', () => {
    expect(discardPairs([0, 13, 26, 52]).rest).toEqual([26, 52])
  })

  it('4人でカウントダウンを始め、9人目以降は待つ', () => {
    expect(joined(3).phase).toBe('waiting')
    expect(joined(4).countdown).toBe(30)
    const full = joined(10)
    expect(full.players).toHaveLength(8)
    expect(full.queue).toHaveLength(2)
    expect(full.countdown).toBe(3)
  })

  it('どの対戦も、ジョーカーを持つ1人が残って終わる', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const game = joined(4 + (seed % 5), seed)
      runToResult(game)
      expect(game.loser?.hand).toEqual([52])
    }
  })

  it('敗者は次戦に残り、人数不足なら待つ', () => {
    const game = joined(4)
    runToResult(game)
    const loserId = game.loser!.userId
    game.step()
    expect(game.phase).toBe('waiting')
    expect(game.players.map((p) => p.userId)).toEqual([loserId])
  })

  it('敗北数は log.id の重複を除いて集計する', () => {
    const record = (id: string, userId: string, createdAt: number): LossRecord => ({
      id,
      userId,
      userName: userId,
      profileImage: '',
      createdAt,
    })
    const ranking = buildRanking([record('1', 'a', 1), record('2', 'b', 2), record('3', 'b', 3), record('3', 'b', 3)])
    expect(ranking.map((r) => [r.userId, r.losses])).toEqual([
      ['b', 2],
      ['a', 1],
    ])
  })
})
