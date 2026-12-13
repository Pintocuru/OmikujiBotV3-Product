// products/src/common/sounds/synth/game/gameSoundsExtra.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAudioContext, resetAudioCoreForTest } from '../audioCore'
import { makeAudioContextMock } from '../testAudioContext'
import { playAlarm } from './playAlarm'
import { playApplause } from './playApplause'
import { playCharge } from './playCharge'
import { DRUM_ROLL_MAX_SECONDS, playDrumRoll } from './playDrumRoll'
import { playDrop } from './playDrop'
import { playHeal } from './playHeal'
import { playHeartbeat } from './playHeartbeat'
import { playJump } from './playJump'
import { playMagic } from './playMagic'
import { playPowerUp } from './playPowerUp'
import { playRelease } from './playRelease'
import { playShield } from './playShield'
import { SIREN_MAX_SECONDS, playSiren } from './playSiren'

const sounds = {
  playJump,
  playDrop,
  playPowerUp,
  playDrumRoll,
  playApplause,
  playHeartbeat,
  playAlarm,
  playSiren,
  playCharge,
  playRelease,
  playShield,
  playHeal,
  playMagic
}

describe('ゲーム進行系の合成音(追加分)', () => {
  beforeEach(() => {
    resetAudioCoreForTest()
    vi.stubGlobal('AudioContext', vi.fn(makeAudioContextMock))
  })

  it.each(Object.entries(sounds))('%s は例外なく鳴らせる(音量の境界値を含む)', (_name, play) => {
    for (const volume of [undefined, 0, 1, Number.NaN]) expect(() => play({ volume })).not.toThrow()
    expect(() => play()).not.toThrow()
  })

  it.each(Object.entries(sounds))('%s は AudioContext が無い環境でも例外にならない', (_name, play) => {
    vi.stubGlobal('AudioContext', vi.fn(() => { throw new Error('unsupported') }))
    expect(() => play()).not.toThrow()
  })

  it.each([
    ['playCharge', playCharge],
    ['playDrumRoll', playDrumRoll],
    ['playSiren', playSiren],
    ['playApplause', playApplause]
  ])('%s は長さの境界値・不正値でも例外にならない', (_name, play) => {
    for (const durationSeconds of [-1, 0, 0.01, 1, 1e9, Number.NaN, Infinity]) {
      expect(() => play({ durationSeconds })).not.toThrow()
    }
  })

  it('playDrumRoll は長さを上限に丸め、発音数が際限なく増えない', () => {
    playDrumRoll({ durationSeconds: 1e9 })
    const ctx = getAudioContext() as unknown as ReturnType<typeof makeAudioContextMock>
    expect(ctx.createBufferSource.mock.calls.length).toBeLessThanOrEqual(Math.ceil(DRUM_ROLL_MAX_SECONDS / 0.04) + 1)
  })

  it('playSiren は長さを上限に丸める', () => {
    playSiren({ durationSeconds: 1e9 })
    const ctx = getAudioContext() as unknown as ReturnType<typeof makeAudioContextMock>
    expect(ctx.createOscillator.mock.calls.length).toBeLessThanOrEqual(Math.ceil(SIREN_MAX_SECONDS / 0.6))
  })
})
