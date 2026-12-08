// products/src/ui/game/DeadAir/composables/deadAirView.test.ts
import { describe, expect, it } from 'vitest'
import type { DeadAirStateType } from '@product/types/ui'
import { DEAD_AIR_STALE_MS, interpolateRemain, toDeadAirView } from './deadAirView'

const state = (patch: Partial<DeadAirStateType> = {}): DeadAirStateType => ({
  v: 1,
  sessionId: 's',
  seq: 1,
  phase: 'running',
  remainSeconds: 100,
  speed: 1,
  lives: 2,
  initialLives: 4,
  bonusEnabled: true,
  bonusFraction: 0.5,
  optional: { label: '視聴者', value: 12 },
  ...patch,
})

describe('interpolateRemain', () => {
  it('running のときだけ、経過ぶん (倍速つき) を引く', () => {
    expect(interpolateRemain(state(), 10_000)).toBe(90)
    expect(interpolateRemain(state({ speed: 2 }), 10_000)).toBe(80)
    expect(interpolateRemain(state({ phase: 'paused' }), 10_000)).toBe(100)
    expect(interpolateRemain(state({ phase: 'ready' }), 10_000)).toBe(100)
    expect(interpolateRemain(state({ phase: 'gameOver', remainSeconds: 0 }), 10_000)).toBe(0)
  })

  it('0 を下回らない。負の経過は 0 として扱う', () => {
    expect(interpolateRemain(state({ remainSeconds: 3 }), 10_000)).toBe(0)
    expect(interpolateRemain(state(), -5000)).toBe(100)
  })

  it('途絶したあとは、一定時間ぶん進んだ値で止まる', () => {
    const stalled = interpolateRemain(state(), DEAD_AIR_STALE_MS)
    expect(interpolateRemain(state(), DEAD_AIR_STALE_MS * 10)).toBe(stalled)
    expect(stalled).toBe(100 - DEAD_AIR_STALE_MS / 1000)
  })
})

describe('toDeadAirView', () => {
  it('表示コンポーネントへ渡す値にする', () => {
    expect(toDeadAirView(state(), 0)).toEqual({
      phase: 'running',
      formattedTime: '01:40',
      isWarning: false,
      isCritical: false,
      currentLives: 2,
      lifeFraction: 0.5,
      bonusEnabled: true,
      bonusFraction: 0.5,
      optionalValue: 12,
      optionalLabel: '視聴者',
    })
  })

  it('ready と paused は、running として渡す。gameOver はそのまま', () => {
    expect(toDeadAirView(state({ phase: 'ready' }), 0).phase).toBe('running')
    expect(toDeadAirView(state({ phase: 'paused' }), 0).phase).toBe('running')
    expect(toDeadAirView(state({ phase: 'gameOver', lives: 0, remainSeconds: 0 }), 0).phase).toBe('gameOver')
  })

  it('30 秒以下で警告、10 秒以下で危険。補間した値で判定する', () => {
    expect(toDeadAirView(state({ remainSeconds: 30 }), 0)).toMatchObject({ isWarning: true, isCritical: false })
    expect(toDeadAirView(state({ remainSeconds: 10 }), 0)).toMatchObject({ isWarning: true, isCritical: true })
    expect(toDeadAirView(state({ remainSeconds: 40 }), 12_000)).toMatchObject({ isWarning: true })
  })

  it('一時停止中も警告の見た目を保つ。ゲームオーバー・0 秒は出さない', () => {
    expect(toDeadAirView(state({ phase: 'paused', remainSeconds: 8 }), 0)).toMatchObject({
      isWarning: true,
      isCritical: true,
    })
    expect(toDeadAirView(state({ phase: 'gameOver', remainSeconds: 0, lives: 0 }), 0)).toMatchObject({
      isWarning: false,
      isCritical: false,
    })
    expect(toDeadAirView(state({ remainSeconds: 5 }), 6000)).toMatchObject({ isWarning: false, isCritical: false })
  })

  it('optional がなければ、null と空文字', () => {
    expect(toDeadAirView(state({ optional: null }), 0)).toMatchObject({ optionalValue: null, optionalLabel: '' })
  })
})
