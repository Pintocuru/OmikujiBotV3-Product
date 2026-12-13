// products/src/common/sounds/synth/game/playRelease.ts
import { clampVolume, playNoise, playTone, type SoundOptions } from '../audioCore'

/** 発射・解放。溜めの解放音(ノイズと急降下) */
export const playRelease = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playNoise({ durationSeconds: 0.18, volume })
  playTone({ frequency: 1500, endFrequency: 100, durationSeconds: 0.25, volume, type: 'sawtooth' })
}
