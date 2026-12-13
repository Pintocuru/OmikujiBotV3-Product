// products/src/common/sounds/synth/game/playPop.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 出現・弾ける。短いポップ音 */
export const playPop = (options: SoundOptions = {}): void => {
  playTone({ frequency: 400, endFrequency: 900, durationSeconds: 0.08, volume: clampVolume(options.volume), type: 'sine' })
}
