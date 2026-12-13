// products/src/console/game/ReactionRescue/scripts/reactionRescueRecord.test.ts
import { describe, expect, it } from 'vitest'
import { createGame } from './reactionRescueEngine'
import { PLAYER_USER_ID, buildScoreLog, formatClock } from './reactionRescueRecord'

describe('formatClock', () => {
  it('mm:ss で書く (1 時間を超えたら、分を増やす)', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(65.9)).toBe('01:05')
    expect(formatClock(3725)).toBe('62:05')
  })
})

describe('buildScoreLog', () => {
  it('累計得点を score に、生存時間を item に入れる (id はゲームごと)', () => {
    const state = createGame({ seed: 1 })
    state.score = 1234.4
    state.elapsed = 125
    const log = buildScoreLog(state, 'run-1', 'Player', 1000)
    expect(log).toEqual({
      id: `run-1:${PLAYER_USER_ID}`,
      userId: PLAYER_USER_ID,
      userName: 'Player',
      score: 1234,
      item: '02:05',
      createdAt: 1000,
    })
  })
})
