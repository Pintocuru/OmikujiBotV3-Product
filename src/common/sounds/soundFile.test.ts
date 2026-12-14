// products/src/common/sounds/soundFile.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { playSoundFile } from './soundFile'

type FakeAudio = { src: string; volume: number; play: ReturnType<typeof vi.fn> }
const created: FakeAudio[] = []

describe('playSoundFile', () => {
  beforeEach(() => {
    created.length = 0
    vi.stubGlobal('window', { OmikujiBot: { assetBase: 'http://localhost/' } })
    vi.stubGlobal(
      'Audio',
      vi.fn(function (src: string) {
        const audio: FakeAudio = { src, volume: 1, play: vi.fn(() => Promise.resolve()) }
        created.push(audio)
        return audio
      })
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sounds/ からの相対パスを assetBase 付きの URL にして鳴らす', () => {
    playSoundFile('core/cute.mp3', { volume: 0.5 })
    expect(created).toHaveLength(1)
    expect(created[0].src).toBe('http://localhost/sounds/core/cute.mp3')
    expect(created[0].volume).toBe(0.5)
    expect(created[0].play).toHaveBeenCalledTimes(1)
  })

  it('音量は 0〜1 に丸め、未指定・不正値は 1 にする', () => {
    const volumeOf = (volume?: number) => {
      created.length = 0
      playSoundFile('core/cute.mp3', { volume })
      return created[0].volume
    }
    expect(volumeOf(-1)).toBe(0)
    expect(volumeOf(5)).toBe(1)
    expect(volumeOf(undefined)).toBe(1)
    expect(volumeOf(Number.NaN)).toBe(1)
  })

  it('Audio が使えない・再生が拒否される環境でも例外にならない', async () => {
    vi.stubGlobal(
      'Audio',
      vi.fn(function () {
        throw new Error('unsupported')
      })
    )
    expect(() => playSoundFile('core/cute.mp3')).not.toThrow()
    vi.stubGlobal(
      'Audio',
      vi.fn(function () {
        return { volume: 1, play: () => Promise.reject(new Error('blocked')) }
      })
    )
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => playSoundFile('core/cute.mp3')).not.toThrow()
    await Promise.resolve()
  })
})
