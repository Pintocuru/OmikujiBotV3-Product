// products/src/common/sounds/synth/stream/playJan.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 「ジャーン」。和音を長めに伸ばす */
export const playJan = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume) * 0.5
  for (const frequency of [131, 262, 330, 392, 523]) {
    playTone({ frequency, durationSeconds: 1.3, volume, type: 'sawtooth' })
  }
}
