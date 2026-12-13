// products/src/common/sounds/synth/game/playCoin.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** コイン・得点加算。高音 2 連(後ろの音を長く) */
export const playCoin = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playTone({ frequency: 988, durationSeconds: 0.07, volume, type: 'square' })
  playTone({ frequency: 1319, durationSeconds: 0.3, volume, type: 'square', delaySeconds: 0.07 })
}
