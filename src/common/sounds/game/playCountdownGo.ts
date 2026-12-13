// products/src/common/sounds/synth/game/playCountdownGo.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** カウントダウン終了(GO!)。countdownBeep より高く、少し長い */
export const playCountdownGo = (options: SoundOptions = {}): void => {
  playTone({ frequency: 1320, durationSeconds: 0.4, volume: clampVolume(options.volume), type: 'square' })
}
