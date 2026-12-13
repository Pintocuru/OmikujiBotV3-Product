// products/src/common/sounds/synth/game/playGameOver.ts
import { clampVolume, playNotes, playTone, type SoundOptions } from '../audioCore'

/** ゲームオーバー。下降フレーズ(ソ・ミ・ド)のあと、低く落ちる */
export const playGameOver = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playNotes([392, 330, 262], { stepSeconds: 0.2, durationSeconds: 0.25, volume, type: 'triangle' })
  playTone({ frequency: 220, endFrequency: 70, durationSeconds: 0.7, volume, type: 'sawtooth', delaySeconds: 0.65 })
}
