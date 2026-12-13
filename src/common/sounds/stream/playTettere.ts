// products/src/common/sounds/synth/stream/playTettere.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 「テッテレー」。短い 3 音から、最後の高音を伸ばす(fanfare より軽い) */
export const playTettere = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const notes: [number, number, number][] = [
    [523, 0, 0.1],
    [659, 0.11, 0.1],
    [784, 0.22, 0.1],
    [1047, 0.33, 0.55]
  ]
  for (const [frequency, delaySeconds, durationSeconds] of notes) {
    playTone({ frequency, durationSeconds, volume, type: 'square', delaySeconds })
  }
}
