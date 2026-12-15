// products/src/ui/game/EternalDoor/scripts/eternalDoorEngine.test.ts
import { describe, it, expect } from 'vitest'
import { pickNextBackground } from './eternalDoorBackground'
import { doorSlotOf } from './eternalDoorSlots'
import {
  COUNTDOWN_LABELS,
  COUNTDOWN_STEP_SECONDS,
  DOOR_SECONDS,
  HINT_SECONDS,
  MOVE_COOLDOWN_SECONDS,
  RESTART_SECONDS,
} from './eternalDoorConstants'
import {
  advance,
  createGame,
  doorApproach,
  pressReaction,
  safeLanes,
  type GameEvent,
  type GameState,
} from './eternalDoorEngine'

const seq = (...values: number[]) => {
  let i = 0
  return () => values[i++] ?? 0
}

const gameWithTrap = (trapLane: number): GameState => createGame(seq((trapLane + 0.5) / 3))

const skipCountdown = (game: GameState, rng: () => number = seq(0)) => {
  const total = COUNTDOWN_LABELS.length * COUNTDOWN_STEP_SECONDS
  advance(game, total, rng, [])
  expect(game.phase).toBe('running')
}

describe('createGame', () => {
  it('カウントダウンから始まり、真ん中レーン・ハズレは 1 枚', () => {
    const game = gameWithTrap(2)
    expect(game.phase).toBe('countdown')
    expect(game.lane).toBe(1)
    expect(game.trapLane).toBe(2)
    expect(safeLanes(game.trapLane)).toEqual([0, 1])
  })
})

describe('countdown', () => {
  it('0.5 秒刻みで 3→2→1→GO! のあと running になる', () => {
    const game = gameWithTrap(0)
    const events: GameEvent[] = []
    advance(game, COUNTDOWN_STEP_SECONDS, seq(0), events)
    expect(events.some((e) => e.type === 'countdown' && e.label === '2')).toBe(true)
    advance(game, COUNTDOWN_STEP_SECONDS, seq(0), events)
    advance(game, COUNTDOWN_STEP_SECONDS, seq(0), events)
    expect(events.some((e) => e.type === 'countdown' && e.label === 'GO!')).toBe(true)
    advance(game, COUNTDOWN_STEP_SECONDS, seq(0), events)
    expect(game.phase).toBe('running')
    expect(events.some((e) => e.type === 'countdownDone')).toBe(true)
  })
})

describe('pressReaction', () => {
  it('下のレーンへ循環して動き、同時に答えが光る', () => {
    const game = gameWithTrap(0)
    skipCountdown(game)
    const events: GameEvent[] = []
    pressReaction(game, seq(0), events)
    expect(game.lane).toBe(2)
    expect(game.hintLeft).toBe(HINT_SECONDS)
    expect(safeLanes(0)).toContain(game.hintLane)
    expect(events.map((e) => e.type)).toEqual(['hint', 'laneMove'])
    advance(game, MOVE_COOLDOWN_SECONDS, seq(0), [])
    pressReaction(game, seq(0), [])
    expect(game.lane).toBe(0)
  })

  it('クールダウン中はレーンが動かないが、答えの光は延長される', () => {
    const game = gameWithTrap(0)
    skipCountdown(game)
    pressReaction(game, seq(0), [])
    const lane = game.lane
    const hintLane = game.hintLane
    advance(game, 2, seq(0), [])
    expect(game.hintLeft).toBe(HINT_SECONDS - 2)
    pressReaction(game, seq(0), [])
    expect(game.lane).not.toBe(lane)
    const movedLane = game.lane
    advance(game, 0.5, seq(0), [])
    const events: GameEvent[] = []
    pressReaction(game, seq(0.99), events)
    expect(game.lane).toBe(movedLane)
    expect(game.hintLeft).toBe(HINT_SECONDS)
    expect(game.hintLane).toBe(hintLane)
    expect(events).toEqual([])
  })

  it('光っている間に押しても、光るレーンは変わらない', () => {
    const game = gameWithTrap(1)
    skipCountdown(game)
    pressReaction(game, seq(0), [])
    const hintLane = game.hintLane
    advance(game, 1, seq(0), [])
    pressReaction(game, seq(0.99), [])
    expect(game.hintLane).toBe(hintLane)
  })

  it('光が消えたあとに押しても、同じ安全レーンが光る(もう 1 つの安全レーンは光らない)', () => {
    const game = gameWithTrap(2)
    skipCountdown(game)
    const events: GameEvent[] = []
    pressReaction(game, seq(0.99), events)
    const hintLane = game.hintLane
    expect(safeLanes(2)).toContain(hintLane)
    advance(game, HINT_SECONDS, seq(0), [])
    expect(game.hintLeft).toBe(0)
    pressReaction(game, seq(0), events)
    expect(game.hintLane).toBe(hintLane)
    expect(events.filter((e) => e.type === 'hint').every((e) => e.type === 'hint' && e.lane === hintLane)).toBe(true)
  })

  it('次のドア組では、そのドアの安全レーンのどちらかを光らせる(ハズレは光らない)', () => {
    const game = gameWithTrap(0)
    skipCountdown(game)
    advance(game, DOOR_SECONDS, seq(1 / 3 + 0.01), [])
    expect(game.cleared).toBe(1)
    expect(safeLanes(game.trapLane)).toContain(game.hintLane)
    expect(game.hintLane).not.toBe(game.trapLane)
  })

  it('カウントダウン中・ゲームオーバー中は何も起きない', () => {
    const game = gameWithTrap(1)
    const events: GameEvent[] = []
    pressReaction(game, seq(0), events)
    expect(events).toEqual([])
    skipCountdown(game, seq(0))
    advance(game, DOOR_SECONDS, seq(0), [])
    expect(game.phase).toBe('gameOver')
    pressReaction(game, seq(0), events)
    expect(events).toEqual([])
    expect(game.hintLeft).toBe(0)
  })
})

describe('advance(ドアへの到達)', () => {
  it('安全なドアに着くと突破数が増え、レーンはそのまま', () => {
    const game = gameWithTrap(0)
    skipCountdown(game)
    game.lane = 2
    const events: GameEvent[] = []
    advance(game, DOOR_SECONDS, seq(0.9), events)
    expect(events.map((e) => e.type)).toEqual(['break'])
    expect(game.cleared).toBe(1)
    expect(game.phase).toBe('running')
    expect(game.lane).toBe(2)
    expect(game.progress).toBe(0)
    expect(game.hintLeft).toBe(0)
  })

  it('ハズレのドアに着くとゲームオーバーになり、突破数は増えない', () => {
    const game = gameWithTrap(1)
    skipCountdown(game)
    const events: GameEvent[] = []
    advance(game, DOOR_SECONDS, seq(0), events)
    expect(events.map((e) => e.type)).toEqual(['bounce', 'gameOver'])
    expect(events[1]).toEqual({ type: 'gameOver', cleared: 0 })
    expect(game.phase).toBe('gameOver')
    expect(game.restartLeft).toBe(RESTART_SECONDS)
  })

  it('ゲームオーバーから 5 秒後に、カウントダウン付きで再開する', () => {
    const game = gameWithTrap(1)
    skipCountdown(game)
    advance(game, DOOR_SECONDS, seq(0), [])
    const events: GameEvent[] = []
    advance(game, RESTART_SECONDS - 0.1, seq(0), events)
    expect(game.phase).toBe('gameOver')
    advance(game, 0.1, seq(0.5), events)
    expect(events.map((e) => e.type)).toEqual(['restart'])
    expect(game.phase).toBe('countdown')
    expect(game.cleared).toBe(0)
    expect(game.lane).toBe(1)
  })

  it('大きな dt でも、複数のドアをまたいで進む', () => {
    const game = gameWithTrap(0)
    skipCountdown(game)
    const events: GameEvent[] = []
    advance(game, DOOR_SECONDS * 2 + 3, seq(0.4), events)
    expect(events.filter((e) => e.type === 'break')).toHaveLength(1)
    expect(events.filter((e) => e.type === 'bounce')).toHaveLength(1)
    expect(game.phase).toBe('gameOver')
  })

  it('クールダウンは、ドアが変わっても続く', () => {
    const game = gameWithTrap(0)
    skipCountdown(game)
    advance(game, DOOR_SECONDS - 0.5, seq(0), [])
    game.cooldown = MOVE_COOLDOWN_SECONDS
    advance(game, 0.5, seq(0.9), [])
    expect(game.cleared).toBe(1)
    expect(game.cooldown).toBeGreaterThan(0)
  })
})

describe('doorApproach', () => {
  it('カウントダウン中は null', () => {
    const game = gameWithTrap(0)
    expect(doorApproach(game)).toBeNull()
  })
})

describe('pickNextBackground', () => {
  const keys = ['a', 'b', 'c'] as const
  it('いまの背景以外から選ぶ(同じ背景は連続しない)', () => {
    for (const current of keys) {
      for (const r of [0, 0.34, 0.67, 0.999]) expect(pickNextBackground(current, keys, () => r)).not.toBe(current)
    }
  })
  it('選べる背景が 1 つだけなら、そのまま', () => {
    expect(pickNextBackground('a', ['a'], () => 0.5)).toBe('a')
  })
})

describe('doorSlotOf', () => {
  const all = () => true
  const none = () => false
  it('見分け OFF: レーンの順に枠 0・1・2(ハズレの位置は関係ない)', () => {
    for (const trap of [0, 1, 2]) for (const lane of [0, 1, 2]) expect(doorSlotOf(lane, trap, false, all)).toBe(lane)
  })
  it('見分け ON: ハズレは枠 2 専用、安全な 2 枚は上から枠 0・1', () => {
    expect(doorSlotOf(0, 0, true, all)).toBe(2)
    expect(doorSlotOf(1, 0, true, all)).toBe(0)
    expect(doorSlotOf(2, 0, true, all)).toBe(1)
    expect(doorSlotOf(0, 1, true, all)).toBe(0)
    expect(doorSlotOf(1, 1, true, all)).toBe(2)
    expect(doorSlotOf(2, 1, true, all)).toBe(1)
    expect(doorSlotOf(0, 2, true, all)).toBe(0)
    expect(doorSlotOf(1, 2, true, all)).toBe(1)
    expect(doorSlotOf(2, 2, true, all)).toBe(2)
  })
  it('画像のない枠はドット絵(null)。安全なドアは、もう一方の安全用の枠の画像で代わりになる。ハズレは代わりにならない', () => {
    expect(doorSlotOf(0, 2, true, none)).toBeNull()
    expect(doorSlotOf(0, 2, true, (s) => s === 1)).toBe(1)
    expect(doorSlotOf(0, 2, true, (s) => s === 0 || s === 1)).toBe(0)
    expect(doorSlotOf(2, 2, true, (s) => s !== 2)).toBeNull()
    expect(doorSlotOf(1, 0, false, (s) => s === 0)).toBeNull()
  })
})
