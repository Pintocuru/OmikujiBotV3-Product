// products/src/common/sounds/synth/game/playCountdownBeep.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** カウントダウン(3・2・1)の短い電子ビープ */
export const playCountdownBeep = (options: SoundOptions = {}): void => {
  playTone({ frequency: 660, durationSeconds: 0.12, volume: clampVolume(options.volume), type: 'square' })
}
