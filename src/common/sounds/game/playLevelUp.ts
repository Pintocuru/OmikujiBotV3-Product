// products/src/common/sounds/game/playLevelUp.ts
import { clampVolume, playNotes, type SoundOptions } from '../audioCore'

/** レベルアップ・段階解放。上昇アルペジオ */
export const playLevelUp = (options: SoundOptions = {}): void => {
  playNotes([523, 659, 784, 1047, 1319], {
    stepSeconds: 0.07,
    durationSeconds: 0.16,
    volume: clampVolume(options.volume),
    type: 'triangle',
  })
}
