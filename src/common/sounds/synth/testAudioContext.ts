// products/src/common/sounds/synth/testAudioContext.ts
// 合成音のテスト用 AudioContext モック(本番コードからは import しない)
import { vi } from 'vitest'

export const makeAudioContextMock = () => {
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
    createBufferSource: vi.fn(() => ({ ...node(), buffer: null, start: vi.fn() }))
  }
}
