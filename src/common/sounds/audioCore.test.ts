// products/src/common/sounds/audioCore.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_VOLUME,
  canPlay,
  clampVolume,
  getAudioContext,
  playNoise,
  playTone,
  resetAudioCoreForTest,
} from './audioCore'

const makeContext = () => {
  const param = () => ({ setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), value: 0 })
  const node = () => ({ connect: vi.fn((n: unknown) => n) })
  return {
    state: 'running',
    currentTime: 0,
    sampleRate: 8000,
    destination: {},
    resume: vi.fn(),
    createGain: vi.fn(() => ({ ...node(), gain: param() })),
    createOscillator: vi.fn(() => ({ ...node(), frequency: param(), type: 'sine', start: vi.fn(), stop: vi.fn() })),
    createBuffer: vi.fn((_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) })),
    createBufferSource: vi.fn(() => ({ ...node(), buffer: null, start: vi.fn() })),
  }
}

describe('audioCore', () => {
  beforeEach(() => {
    resetAudioCoreForTest()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return makeContext()
      })
    )
  })

  it('AudioContext を使い回す', () => {
    expect(getAudioContext()).toBe(getAudioContext())
    expect(AudioContext).toHaveBeenCalledTimes(1)
  })

  it('AudioContext を作れなくても例外にならない', () => {
    vi.stubGlobal(
      'AudioContext',
      vi.fn(() => {
        throw new Error('unsupported')
      })
    )
    expect(() => playTone({ frequency: 440, durationSeconds: 0.1 })).not.toThrow()
    expect(() => playNoise({ durationSeconds: 0.1 })).not.toThrow()
  })

  it('境界値でも例外にならない', () => {
    expect(() =>
      playTone({ frequency: 0, endFrequency: -5, durationSeconds: 0, volume: 99, delaySeconds: -1 })
    ).not.toThrow()
    expect(() => playNoise({ durationSeconds: 0, volume: Number.NaN })).not.toThrow()
  })

  it('音量を 0〜1 に収める', () => {
    expect(clampVolume(undefined)).toBe(DEFAULT_VOLUME)
    expect(clampVolume(Number.NaN)).toBe(DEFAULT_VOLUME)
    expect(clampVolume(-1)).toBe(0)
    expect(clampVolume(5)).toBe(1)
  })

  it('canPlay は最小間隔内の連打を止める', () => {
    expect(canPlay('tick', 100, 0)).toBe(true)
    expect(canPlay('tick', 100, 50)).toBe(false)
    expect(canPlay('tick', 100, 100)).toBe(true)
    expect(canPlay('other', 100, 101)).toBe(true)
  })
})
