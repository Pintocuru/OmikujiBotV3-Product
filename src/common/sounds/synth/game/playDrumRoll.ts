// products/src/common/sounds/synth/game/playDrumRoll.ts
import { clampSeconds, clampVolume, playNoise, type DurationSoundOptions } from '../audioCore'

export const DRUM_ROLL_MIN_SECONDS = 0.2
export const DRUM_ROLL_MAX_SECONDS = 10
const HIT_INTERVAL_SECONDS = 0.04

/** 結果発表前のドラムロール。ノイズの連打が徐々に強くなる(既定 1.5 秒、0.2〜10 秒) */
export const playDrumRoll = (options: DurationSoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const seconds = clampSeconds(options.durationSeconds, DRUM_ROLL_MIN_SECONDS, DRUM_ROLL_MAX_SECONDS, 1.5)
  const hits = Math.max(1, Math.floor(seconds / HIT_INTERVAL_SECONDS))
  for (let i = 0; i < hits; i++) {
    const level = 0.3 + 0.7 * (i / Math.max(1, hits - 1))
    playNoise({ durationSeconds: 0.05, volume: volume * level, delaySeconds: i * HIT_INTERVAL_SECONDS })
  }
}
