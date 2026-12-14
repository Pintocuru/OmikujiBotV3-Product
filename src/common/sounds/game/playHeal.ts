// products/src/common/sounds/game/playHeal.ts
import { clampVolume, playNotes, type SoundOptions } from '../audioCore'

/** 回復。柔らかい上昇音(サイン波) */
export const playHeal = (options: SoundOptions = {}): void => {
  playNotes([523, 659, 784], {
    stepSeconds: 0.12,
    durationSeconds: 0.3,
    volume: clampVolume(options.volume) * 0.8,
    type: 'sine',
  })
}
