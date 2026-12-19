// products/src/common/sounds/game/gameSounds.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetAudioCoreForTest } from '../audioCore'
import { playCoin } from './playCoin'
import { playCountdownBeep } from './playCountdownBeep'
import { playCountdownGo } from './playCountdownGo'
import { playLevelUp } from './playLevelUp'
import { playStartJingle } from './playStartJingle'
import { playTick } from './playTick'
import { playTimeUp } from './playTimeUp'

const oscillators: { frequency: { setValueAtTime: ReturnType<typeof vi.fn> } }[] = []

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
    createOscillator: vi.fn(() => {
      const osc = { ...node(), frequency: param(), type: 'sine', start: vi.fn(), stop: vi.fn() }
      oscillators.push(osc)
      return osc
    }),
    createBuffer: vi.fn((_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) })),
    createBufferSource: vi.fn(() => ({ ...node(), buffer: null, start: vi.fn() })),
  }
}

const simple = {
  playCountdownBeep,
  playCountdownGo,
  playTick,
  playTimeUp,
  playStartJingle,
  playLevelUp,
  playCoin,
}

describe('ゲーム進行系の合成音', () => {
  beforeEach(() => {
    resetAudioCoreForTest()
    oscillators.length = 0
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return makeContext()
      })
    )
  })

  it.each(Object.entries(simple))('%s は例外なく鳴らせる(音量の境界値を含む)', (_name, play) => {
    expect(() => play()).not.toThrow()
    expect(() => play({ volume: 0 })).not.toThrow()
    expect(() => play({ volume: 1 })).not.toThrow()
    expect(() => play({ volume: Number.NaN })).not.toThrow()
  })

  it.each(Object.entries(simple))('%s は AudioContext が無い環境でも例外にならない', (_name, play) => {
    resetAudioCoreForTest()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(() => {
        throw new Error('unsupported')
      })
    )
    expect(() => play()).not.toThrow()
  })

  it('playTick は最小間隔内の連打を間引く', () => {
    // 実時間だと負荷で最小間隔(50ms)を超えて不安定になるため時刻を固定する
    vi.useFakeTimers()
    try {
      playTick()
      playTick()
      expect(oscillators).toHaveLength(1)
    } finally {
      vi.useRealTimers()
    }
  })
})
