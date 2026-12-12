// products/src/console/game/OshikuraChain/scripts/lowTimeWarning.test.ts
import { describe, expect, it } from 'vitest'
import { lowTimeWarningOf } from './lowTimeWarning'

describe('lowTimeWarningOf', () => {
  it('60 秒を切ったら警告を始める', () => {
    expect(lowTimeWarningOf(61, false)).toBe(false)
    expect(lowTimeWarningOf(60, false)).toBe(true)
    expect(lowTimeWarningOf(0, false)).toBe(true)
  })

  it('警告中は 70 秒を超えるまで止まらない (境目でばたつかない)', () => {
    expect(lowTimeWarningOf(65, true)).toBe(true)
    expect(lowTimeWarningOf(70, true)).toBe(true)
    expect(lowTimeWarningOf(71, true)).toBe(false)
  })

  it('止まったあと、また 60 秒を切ったら再び警告する', () => {
    expect(lowTimeWarningOf(65, false)).toBe(false)
    expect(lowTimeWarningOf(59, false)).toBe(true)
  })
})
