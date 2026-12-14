// products/src/console/control/SoundTest/soundCatalog.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetAudioCoreForTest } from '@product/common/sounds/audioCore'
import { SOUND_FILE_DEFS } from '@product/common/sounds/soundFileDefs'
import { SOUND_CATALOG, SOUND_GROUP_LABELS } from './soundCatalog'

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

describe('soundCatalog', () => {
  beforeEach(() => {
    resetAudioCoreForTest()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return makeContext()
      })
    )
  })

  it('key が重複せず、グループが定義済み', () => {
    const keys = SOUND_CATALOG.map((s) => s.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const s of SOUND_CATALOG) expect(SOUND_GROUP_LABELS[s.group]).toBeTruthy()
  })

  it('param の範囲内に初期値があり、境界値でも例外なく鳴らせる', () => {
    for (const s of SOUND_CATALOG) {
      if (s.param) expect(s.param.defaultValue).toBeGreaterThanOrEqual(s.param.min)
      const values = s.param ? [s.param.min, s.param.defaultValue, s.param.max] : [0]
      for (const param of values) {
        expect(() => s.play({ volume: 0, param })).not.toThrow()
        expect(() => s.play({ volume: 1, param })).not.toThrow()
      }
    }
  })

  it('素材ファイルは soundFileDefs の定義から全部並び、画面の音量をそのまま渡して鳴らす', () => {
    const created: { src: string; volume: number; play: ReturnType<typeof vi.fn> }[] = []
    vi.stubGlobal('window', { OmikujiBot: { assetBase: './' } })
    vi.stubGlobal(
      'Audio',
      vi.fn(function (src: string) {
        const audio = { src, volume: 1, play: vi.fn(() => Promise.resolve()) }
        created.push(audio)
        return audio
      })
    )
    const files = SOUND_CATALOG.filter((s) => s.group === 'file')
    expect(files.map((s) => s.key)).toEqual(Object.keys(SOUND_FILE_DEFS))
    const cute = files.find((s) => s.key === 'cute')!
    cute.play({ volume: 0.8, param: 0 })
    expect(created[0].src).toBe('./sounds/core/cute.mp3')
    expect(created[0].volume).toBeCloseTo(0.8)
    vi.unstubAllGlobals()
  })
})
