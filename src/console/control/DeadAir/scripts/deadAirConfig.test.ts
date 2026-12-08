// products/src/console/control/DeadAir/scripts/deadAirConfig.test.ts
import { describe, expect, it } from 'vitest'
import { createDefaultConfig, parseConfig, sanitizeConfig } from './deadAirConfig'

describe('sanitizeConfig', () => {
  it('範囲外の値を、範囲内に丸める', () => {
    const config = sanitizeConfig({ initialMinutes: 999, initialLives: 1 })
    expect(config.initialMinutes).toBe(60)
    expect(config.initialLives).toBe(3)
    expect(sanitizeConfig({ initialMinutes: 0 }).initialMinutes).toBe(1)
    expect(sanitizeConfig({ initialLives: 99 }).initialLives).toBe(10)
  })

  it('数でない値・欠けた値は、既定値にする', () => {
    expect(sanitizeConfig({ initialMinutes: 'x', initialLives: undefined, bonusEnabled: 'yes' })).toEqual(
      createDefaultConfig()
    )
  })

  it('知らない counterKey のルールは捨てる', () => {
    const config = sanitizeConfig({
      rules: [
        { counterKey: 'viewer', effect: 'timer', value: 2, threshold: 10 },
        { counterKey: 'totalComments', effect: 'timer', value: 1, threshold: 10 },
        { counterKey: 'myVariable', effect: 'life', value: 1, threshold: 1 },
      ],
    })
    expect(config.rules).toEqual([{ counterKey: 'viewer', effect: 'timer', value: 2, threshold: 10 }])
  })

  it('ルールの value / threshold を丸める。不正な effect のルールは捨てる', () => {
    const config = sanitizeConfig({
      rules: [
        { counterKey: 'upVote', effect: 'life', value: 50, threshold: 0 },
        { counterKey: 'upVote', effect: 'bomb', value: 1, threshold: 1 },
      ],
    })
    expect(config.rules).toEqual([{ counterKey: 'upVote', effect: 'life', value: 10, threshold: 1 }])
  })

  it('ルールは 10 件まで', () => {
    const rules = Array.from({ length: 20 }, () => ({
      counterKey: 'reaction',
      effect: 'timer',
      value: 1,
      threshold: 5,
    }))
    expect(sanitizeConfig({ rules }).rules).toHaveLength(10)
  })

  it('表示するカウンターは、4 種のキーか null', () => {
    expect(sanitizeConfig({ optionalCounterKey: 'follower' }).optionalCounterKey).toBe('follower')
    expect(sanitizeConfig({ optionalCounterKey: 'syoken' }).optionalCounterKey).toBeNull()
    expect(sanitizeConfig({ optionalCounterKey: null }).optionalCounterKey).toBeNull()
  })
})

describe('parseConfig', () => {
  it('オブジェクトでなければ、既定値', () => {
    expect(parseConfig(null)).toEqual({ config: createDefaultConfig(), warning: null })
    expect(parseConfig([])).toEqual({ config: createDefaultConfig(), warning: null })
  })

  it('ルールを捨てたときは、警告を返す', () => {
    const { config, warning } = parseConfig({
      initialMinutes: 10,
      rules: [{ counterKey: 'totalComments', effect: 'timer', value: 1, threshold: 10 }],
      updatedAt: '2026-12-08T00:00:00.000Z',
    })
    expect(config.initialMinutes).toBe(10)
    expect(config.rules).toEqual([])
    expect(warning).toBe('droppedRules')
  })

  it('サーバーが付ける updatedAt などの、知らない項目は無視する', () => {
    const { config, warning } = parseConfig({ initialLives: 5, updatedAt: 'x' })
    expect(config.initialLives).toBe(5)
    expect(warning).toBeNull()
  })
})
