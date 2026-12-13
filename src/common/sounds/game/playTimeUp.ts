// products/src/common/sounds/synth/game/playTimeUp.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 時間切れ。下降するブザー(2 回) */
export const playTimeUp = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playTone({ frequency: 440, endFrequency: 110, durationSeconds: 0.5, volume, type: 'sawtooth' })
  playTone({ frequency: 330, endFrequency: 80, durationSeconds: 0.7, volume, type: 'sawtooth', delaySeconds: 0.55 })
}
