// products/src/ui/game/EternalDoor/scripts/eternalDoorEngine.test.ts
import { describe, it, expect } from 'vitest'
import { DOOR_SECONDS, HINT_SECONDS, MOVE_COOLDOWN_SECONDS, RESTART_SECONDS } from './eternalDoorConstants'
import {
  advance,
  createGame,
  doorApproach,
  pressReaction,
  safeLanes,
  type GameEvent,
  type GameState,
} from './eternalDoorEngine'

/** 決まった順に値を返す乱数(足りなくなったら 0) */
const seq = (...values: number[]) => {
  let i = 0
  return () => values[i++] ?? 0
}

/** trapLane を指定したゲーム(createGame の乱数は 1 回目の値で trapLane が決まる) */
const gameWithTrap = (trapLane: number): GameState => createGame(seq((trapLane + 0.5) / 3))

describe('createGame', () => {
  it('真ん中のレーンから始まり、ハズレは 1 枚だけ', () => {
    const game = gameWithTrap(2)
    expect(game.lane).toBe(1)
    expect(game.trapLane).toBe(2)
    expect(safeLanes(game.trapLane)).toEqual([0, 1])
  })
})

describe('pressReaction', () => {
  it('下のレーンへ循環して動き、同時に答えが光る', () => {
    const game = gameWithTrap(0)
    const events: GameEvent[] = []
    pressReaction(game, seq(0), events)
    expect(game.lane).toBe(2)
    expect(game.hintLeft).toBe(HINT_SECONDS)
    expect(safeLanes(0)).toContain(game.hintLane)
    expect(events.map((e) => e.type)).toEqual(['hint', 'laneMove'])

    advance(game, MOVE_COOLDOWN_SECONDS, seq(0), [])
    pressReaction(game, seq(0), [])
    expect(game.lane).toBe(0) // 下 → 上に循環
  })

  it('クールダウン中はレーンが動かないが、答えの光は延長される', () => {
    const game = gameWithTrap(0)
    pressReaction(game, seq(0), [])
    const lane = game.lane
    const hintLane = game.hintLane

    advance(game, 2, seq(0), [])
    expect(game.hintLeft).toBe(HINT_SECONDS - 2)
    // 2 秒たってクールダウンは明けているので、ここは動く
    pressReaction(game, seq(0), [])
    expect(game.lane).not.toBe(lane)
    const movedLane = game.lane

    advance(game, 0.5, seq(0), [])
    const events: GameEvent[] = []
    pressReaction(game, seq(0.99), events)
    expect(game.lane).toBe(movedLane) // クールダウン中は動かない
    expect(game.hintLeft).toBe(HINT_SECONDS) // 光は今から 3 秒に延びる
    expect(game.hintLane).toBe(hintLane) // 光っている間は同じレーン
    expect(events).toEqual([])
  })

  it('光っている間に押しても、光るレーンは変わらない', () => {
    const game = gameWithTrap(1)
    pressReaction(game, seq(0), [])
    const hintLane = game.hintLane
    advance(game, 1, seq(0), [])
    pressReaction(game, seq(0.99), [])
    expect(game.hintLane).toBe(hintLane)
  })

  it('光が消えたあとに押すと、突破できる 2 レーンから選び直す', () => {
    const game = gameWithTrap(2)
    pressReaction(game, seq(0.99), [])
    expect(game.hintLane).toBe(1) // safe = [0, 1] の最後
    advance(game, HINT_SECONDS, seq(0), [])
    expect(game.hintLeft).toBe(0)
    pressReaction(game, seq(0), [])
    expect(game.hintLane).toBe(0)
  })

  it('ゲームオーバー中は何も起きない', () => {
    const game = gameWithTrap(1)
    advance(game, DOOR_SECONDS, seq(0), [])
    expect(game.phase).toBe('gameOver')
    const events: GameEvent[] = []
    pressReaction(game, seq(0), events)
    expect(events).toEqual([])
    expect(game.hintLeft).toBe(0)
  })
})

describe('advance(ドアへの到達)', () => {
  it('安全なドアに着くと突破数が増え、真ん中から次のドアへ進む', () => {
    const game = gameWithTrap(0) // 真ん中は安全
    const events: GameEvent[] = []
    advance(game, DOOR_SECONDS, seq(0.9), events)
    expect(events.map((e) => e.type)).toEqual(['break'])
    expect(game.cleared).toBe(1)
    expect(game.phase).toBe('running')
    expect(game.lane).toBe(1)
    expect(game.progress).toBe(0)
    expect(game.trapLane).toBe(2)
    expect(game.hintLeft).toBe(0)
  })

  it('ハズレのドアに着くとゲームオーバーになり、突破数は増えない', () => {
    const game = gameWithTrap(1)
    const events: GameEvent[] = []
    advance(game, DOOR_SECONDS, seq(0), events)
    expect(events.map((e) => e.type)).toEqual(['bounce', 'gameOver'])
    expect(events[1]).toEqual({ type: 'gameOver', cleared: 0 })
    expect(game.phase).toBe('gameOver')
    expect(game.restartLeft).toBe(RESTART_SECONDS)
  })

  it('ゲームオーバーから 5 秒後に、突破数 0 で自動再開する', () => {
    const game = gameWithTrap(1)
    advance(game, DOOR_SECONDS, seq(0), [])
    const events: GameEvent[] = []
    advance(game, RESTART_SECONDS - 0.1, seq(0), events)
    expect(game.phase).toBe('gameOver')
    advance(game, 0.1, seq(0.5), events)
    expect(events.map((e) => e.type)).toEqual(['restart'])
    expect(game.phase).toBe('running')
    expect(game.cleared).toBe(0)
    expect(game.lane).toBe(1)
  })

  it('大きな dt でも、複数のドアをまたいで進む(20 秒は固定で、突破が増えても速くならない)', () => {
    const game = gameWithTrap(0)
    const events: GameEvent[] = []
    // 乱数 0.4 → trapLane 1(次のドアは真ん中がハズレ)。真ん中のままなので 2 枚目で終わる
    advance(game, DOOR_SECONDS * 2 + 3, seq(0.4), events)
    expect(events.filter((e) => e.type === 'break')).toHaveLength(1)
    expect(events.filter((e) => e.type === 'bounce')).toHaveLength(1)
    expect(game.phase).toBe('gameOver')
  })

  it('クールダウンは、ドアが変わっても続く', () => {
    const game = gameWithTrap(0)
    advance(game, DOOR_SECONDS - 0.5, seq(0), [])
    game.cooldown = MOVE_COOLDOWN_SECONDS
    advance(game, 0.5, seq(0.9), [])
    expect(game.cooldown).toBeCloseTo(MOVE_COOLDOWN_SECONDS - 0.5)
  })
})

describe('doorApproach', () => {
  it('最後の 1 秒だけ見え、0 → 1 で進む', () => {
    const game = gameWithTrap(0)
    advance(game, DOOR_SECONDS - 1.01, seq(0), [])
    expect(doorApproach(game)).toBeNull()
    advance(game, 0.51, seq(0), [])
    expect(doorApproach(game)).toBeCloseTo(0.5)
  })
})
