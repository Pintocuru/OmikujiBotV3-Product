// products/src/common/sounds/synth/stream/streamSounds.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAudioContext, resetAudioCoreForTest } from '../audioCore'
import { makeAudioContextMock } from '../testAudioContext'
import { playBoyon } from './playBoyon'
import { playDokidoki } from './playDokidoki'
import { playExplosionBig } from './playExplosionBig'
import { playExplosionSmall } from './playExplosionSmall'
import { playJan } from './playJan'
import { playKiraan } from './playKiraan'
import { playPikopiko } from './playPikopiko'
import { playTettere } from './playTettere'

const sounds = { playTettere, playJan, playDokidoki, playKiraan, playBoyon, playPikopiko, playExplosionSmall, playExplosionBig }

describe('配信演出系の合成音', () => {
  beforeEach(() => {
    resetAudioCoreForTest()
    vi.stubGlobal('AudioContext', vi.fn(makeAudioContextMock))
  })

  it.each(Object.entries(sounds))('%s は例外なく鳴らせる(音量の境界値を含む)', (_name, play) => {
    expect(() => play()).not.toThrow()
    for (const volume of [0, 1, Number.NaN]) expect(() => play({ volume })).not.toThrow()
  })

  it.each(Object.entries(sounds))('%s は AudioContext が無い環境でも例外にならない', (_name, play) => {
    vi.stubGlobal('AudioContext', vi.fn(() => { throw new Error('unsupported') }))
    expect(() => play()).not.toThrow()
  })

  it('playDokidoki は回数・間隔の境界値でも例外にならず、回数が上限で止まる', () => {
    for (const beats of [-1, 0, 1, 1e9, Number.NaN, Infinity]) {
      expect(() => playDokidoki({ beats, intervalSeconds: Number.NaN })).not.toThrow()
    }
    resetAudioCoreForTest()
    playDokidoki({ beats: 1e9 })
    const ctx = getAudioContext() as unknown as ReturnType<typeof makeAudioContextMock>
    expect(ctx.createOscillator.mock.calls.length).toBe(40)
  })

  it('playPikopiko は回数の境界値でも例外にならず、回数が上限で止まる', () => {
    for (const count of [-1, 0, 1, 1e9, Number.NaN, Infinity]) expect(() => playPikopiko({ count })).not.toThrow()
    resetAudioCoreForTest()
    playPikopiko({ count: 1e9 })
    const ctx = getAudioContext() as unknown as ReturnType<typeof makeAudioContextMock>
    expect(ctx.createOscillator.mock.calls.length).toBe(30)
  })
})
