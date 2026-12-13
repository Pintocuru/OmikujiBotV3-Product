// products/src/common/sounds/synth/game/playTick.ts
import { canPlay, clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 連打時に重ならない最小間隔(ミリ秒) */
export const TICK_MIN_INTERVAL_MS = 50

/** 時計のカチカチ。残り時間・タイマー用(連打しても最小間隔で間引く) */
export const playTick = (options: SoundOptions = {}): void => {
  if (!canPlay('synth:tick', TICK_MIN_INTERVAL_MS)) return
  playTone({ frequency: 1800, durationSeconds: 0.03, volume: clampVolume(options.volume) * 0.8, type: 'square' })
}
