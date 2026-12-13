// products/src/common/sounds/synth/stream/playExplosionSmall.ts
import { clampVolume, playNoise, playTone, type SoundOptions } from '../audioCore'

/** 小爆発。explosion(mp3)より短く軽い */
export const playExplosionSmall = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playNoise({ durationSeconds: 0.25, volume })
  playTone({ frequency: 160, endFrequency: 40, durationSeconds: 0.25, volume, type: 'sawtooth' })
}
