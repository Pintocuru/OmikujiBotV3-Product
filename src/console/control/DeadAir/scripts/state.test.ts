// products/src/console/control/DeadAir/scripts/state.test.ts
import { describe, expect, it } from 'vitest'
import { DeadAirStateSchema } from '@product/types/ui'
import { createInitialState, toEngineConfig } from './deadAirEngine'
import { buildDeadAirState } from './state'

const config = toEngineConfig({ initialMinutes: 5, initialLives: 3, bonusEnabled: true })

describe('buildDeadAirState', () => {
  it('スキーマを満たす', () => {
    const state = buildDeadAirState({
      sessionId: 's1',
      seq: 3,
      engine: { ...createInitialState(config), phase: 'running', remainSeconds: 123.456, bonusSeconds: 75 },
      config,
      optional: { label: 'viewer', value: 42 },
    })
    expect(DeadAirStateSchema.safeParse(state).success).toBe(true)
    expect(state).toMatchObject({
      v: 1,
      seq: 3,
      phase: 'running',
      remainSeconds: 123.5,
      lives: 3,
      initialLives: 3,
      bonusEnabled: true,
      bonusFraction: 0.25,
      optional: { label: 'viewer', value: 42 },
    })
  })

  it('optional がなければ null。値がまだなければ 0 で送る', () => {
    const engine = createInitialState(config)
    expect(buildDeadAirState({ sessionId: 's', seq: 0, engine, config, optional: null }).optional).toBeNull()
    expect(
      buildDeadAirState({ sessionId: 's', seq: 0, engine, config, optional: { label: 'x', value: undefined } }).optional
    ).toEqual({ label: 'x', value: 0 })
  })

  it('長いラベル・小数・負の値を収める', () => {
    const state = buildDeadAirState({
      sessionId: 's',
      seq: 0,
      engine: createInitialState(config),
      config,
      optional: { label: 'x'.repeat(100), value: -5.7 },
    })
    expect(state.optional?.label).toHaveLength(40)
    expect(state.optional?.value).toBe(0)
    expect(DeadAirStateSchema.safeParse(state).success).toBe(true)
  })

  it('ボーナスが無効なら bonusFraction は 0', () => {
    const noBonus = toEngineConfig({ initialMinutes: 5, initialLives: 3, bonusEnabled: false })
    const state = buildDeadAirState({
      sessionId: 's',
      seq: 0,
      engine: { ...createInitialState(noBonus), bonusSeconds: 100 },
      config: noBonus,
      optional: null,
    })
    expect(state.bonusFraction).toBe(0)
  })

  it('JSON にしても 1KB に収まる (共有ステートの上限 64KB に十分)', () => {
    const state = buildDeadAirState({
      sessionId: 'x'.repeat(100),
      seq: 999999,
      engine: createInitialState(config),
      config,
      optional: { label: 'x'.repeat(40), value: 999999 },
    })
    expect(JSON.stringify(state).length).toBeLessThan(1024)
  })
})
