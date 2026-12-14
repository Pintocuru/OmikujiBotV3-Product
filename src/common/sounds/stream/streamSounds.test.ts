// products/src/common/sounds/stream/streamSounds.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAudioContext, resetAudioCoreForTest } from '../audioCore'
import { makeAudioContextMock } from '../testAudioContext'
import { playExplosionBig } from './playExplosionBig'
import { playExplosionSmall } from './playExplosionSmall'
import { playJan } from './playJan'
import { playConfirm } from './playConfirm'
import { playPikopiko } from './playPikopiko'

const sounds = { playJan, playConfirm, playPikopiko, playExplosionSmall, playExplosionBig }

describe('配信演出系の合成音', () => {
  beforeEach(() => {
    resetAudioCoreForTest()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return makeAudioContextMock()
      })
    )
  })

  it.each(Object.entries(sounds))('%s は例外なく鳴らせる(音量の境界値を含む)', (_name, play) => {
    expect(() => play()).not.toThrow()
    for (const volume of [0, 1, Number.NaN]) expect(() => play({ volume })).not.toThrow()
  })

  it.each(Object.entries(sounds))('%s は AudioContext が無い環境でも例外にならない', (_name, play) => {
    vi.stubGlobal(
      'AudioContext',
      vi.fn(() => {
        throw new Error('unsupported')
      })
    )
    expect(() => play()).not.toThrow()
  })

  it('playPikopiko は回数の境界値でも例外にならず、回数が上限で止まる', () => {
    for (const count of [-1, 0, 1, 1e9, Number.NaN, Infinity]) expect(() => playPikopiko({ count })).not.toThrow()
    resetAudioCoreForTest()
    playPikopiko({ count: 1e9 })
    const ctx = getAudioContext() as unknown as ReturnType<typeof makeAudioContextMock>
    expect(ctx.createOscillator.mock.calls.length).toBe(30)
  })
})
