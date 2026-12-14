// products/src/common/sounds/scale.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAudioContext, resetAudioCoreForTest } from './audioCore'
import { createScaleStepper, noteFrequency, playRisingScale, scaleFrequency } from './scale'
import { makeAudioContextMock } from './testAudioContext'

type Mock = ReturnType<typeof makeAudioContextMock>
const ctx = () => getAudioContext() as unknown as Mock
const frequencies = () =>
  ctx().createOscillator.mock.results.map(
    (r) =>
      (r.value as { frequency: { setValueAtTime: { mock: { calls: number[][] } } } }).frequency.setValueAtTime.mock
        .calls[0][0]
  )
const starts = () =>
  ctx().createOscillator.mock.results.map(
    (r) => (r.value as { start: { mock: { calls: number[][] } } }).start.mock.calls[0][0]
  )

describe('scale', () => {
  beforeEach(() => {
    resetAudioCoreForTest()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return makeAudioContextMock()
      })
    )
  })

  it('noteFrequency は音名を周波数にする', () => {
    expect(noteFrequency('A4')).toBeCloseTo(440)
    expect(noteFrequency('C4')).toBeCloseTo(261.63, 1)
    expect(noteFrequency('C#4')).toBeCloseTo(277.18, 1)
    expect(noteFrequency('Db4')).toBeCloseTo(277.18, 1)
    expect(noteFrequency('H4')).toBeNull()
    expect(noteFrequency('')).toBeNull()
  })

  it('scaleFrequency は音階を上がり、音階の長さを超えるとオクターブ上がる', () => {
    expect(scaleFrequency(440, 'major', 0)).toBeCloseTo(440)
    expect(scaleFrequency(440, 'major', 7)).toBeCloseTo(880)
    expect(scaleFrequency(440, 'pentatonic', 5)).toBeCloseTo(880)
    expect(scaleFrequency(440, 'major', 1)).toBeGreaterThan(scaleFrequency(440, 'major', 0))
    expect(scaleFrequency(440, 'major', -3)).toBeCloseTo(440)
    expect(scaleFrequency(440, 'major', Number.NaN)).toBeCloseTo(440)
  })

  it('playRisingScale は 0.5 秒ごとに 1 音ずつ上げて予約する', () => {
    playRisingScale(4)
    const f = frequencies()
    expect(f).toHaveLength(4)
    expect(f[1]).toBeGreaterThan(f[0])
    expect(f[3]).toBeGreaterThan(f[2])
    expect(starts().map((s) => Number(s.toFixed(2)))).toEqual([0, 0.5, 1, 1.5])
  })

  it('playRisingScale は境界値・不正値でも例外にならず、個数が上限で止まる', () => {
    for (const steps of [-1, 0, 1, 1e9, Number.NaN, Infinity]) {
      expect(() =>
        playRisingScale(steps, { intervalSeconds: Number.NaN, root: 'X9', volume: Number.NaN })
      ).not.toThrow()
    }
    resetAudioCoreForTest()
    playRisingScale(1e9)
    expect(ctx().createOscillator.mock.calls.length).toBe(48)
  })

  it('createScaleStepper は呼ぶたびに 1 つ上がり、maxDegree で頭打ちになる', () => {
    const stepper = createScaleStepper({ maxDegree: 2 })
    stepper.next()
    stepper.next()
    stepper.next()
    stepper.next()
    const f = frequencies()
    expect(f[1]).toBeGreaterThan(f[0])
    expect(f[2]).toBeGreaterThan(f[1])
    expect(f[3]).toBe(f[2])
    expect(stepper.degree).toBe(2)
    stepper.reset()
    expect(stepper.degree).toBe(0)
  })

  it('createScaleStepper.next は音量を上書きできる', () => {
    const stepper = createScaleStepper()
    expect(() => stepper.next({ volume: 0 })).not.toThrow()
    expect(() => stepper.next({ volume: Number.NaN })).not.toThrow()
  })

  it('createScaleStepper は AudioContext が無くても例外にならない', () => {
    resetAudioCoreForTest()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(() => {
        throw new Error('unsupported')
      })
    )
    expect(() => createScaleStepper().next()).not.toThrow()
  })
})
