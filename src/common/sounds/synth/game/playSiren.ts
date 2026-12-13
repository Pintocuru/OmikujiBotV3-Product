// products/src/common/sounds/synth/game/playSiren.ts
import { clampSeconds, clampVolume, playTone, type DurationSoundOptions } from '../audioCore'

export const SIREN_MIN_SECONDS = 0.6
export const SIREN_MAX_SECONDS = 10
const SWEEP_SECONDS = 0.6

/** 緊急・ボス出現。長めのサイレン(既定 3 秒、0.6〜10 秒) */
export const playSiren = (options: DurationSoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const seconds = clampSeconds(options.durationSeconds, SIREN_MIN_SECONDS, SIREN_MAX_SECONDS, 3)
  const sweeps = Math.max(1, Math.floor(seconds / SWEEP_SECONDS))
  for (let i = 0; i < sweeps; i++) {
    const up = i % 2 === 0
    playTone({
      frequency: up ? 500 : 1000,
      endFrequency: up ? 1000 : 500,
      durationSeconds: SWEEP_SECONDS,
      volume,
      type: 'sawtooth',
      delaySeconds: i * SWEEP_SECONDS
    })
  }
}
