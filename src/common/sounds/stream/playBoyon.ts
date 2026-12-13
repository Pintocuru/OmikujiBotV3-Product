// products/src/common/sounds/synth/stream/playBoyon.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 「ボヨン」。バネのように音程が上下しながら収まる */
export const playBoyon = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const sweeps: [number, number, number, number][] = [
    [180, 520, 0, 0.09],
    [520, 240, 0.09, 0.1],
    [240, 400, 0.19, 0.1],
    [400, 290, 0.29, 0.12],
    [290, 340, 0.41, 0.14]
  ]
  for (const [frequency, endFrequency, delaySeconds, durationSeconds] of sweeps) {
    playTone({ frequency, endFrequency, durationSeconds, volume, type: 'sine', delaySeconds })
  }
}
