// products/src/common/sounds/game/playDrop.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 落下・降下。下降スイープ */
export const playDrop = (options: SoundOptions = {}): void => {
  playTone({
    frequency: 900,
    endFrequency: 140,
    durationSeconds: 0.3,
    volume: clampVolume(options.volume),
    type: 'triangle',
  })
}
