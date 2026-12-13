// products/src/common/sounds/synth/game/playHit.ts
import { clampVolume, playNoise, playTone, type SoundOptions } from '../audioCore'

/** 打撃・衝突。短いノイズと低音 */
export const playHit = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playNoise({ durationSeconds: 0.08, volume })
  playTone({ frequency: 140, endFrequency: 50, durationSeconds: 0.14, volume, type: 'sine' })
}
