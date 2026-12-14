// products/src/common/sounds/game/playStartJingle.ts
import { clampVolume, playNotes, type SoundOptions } from '../audioCore'

/** ゲーム開始。短い上昇フレーズ(ド・ミ・ソ・高いド) */
export const playStartJingle = (options: SoundOptions = {}): void => {
  playNotes([523, 659, 784, 1047], {
    stepSeconds: 0.09,
    durationSeconds: 0.14,
    volume: clampVolume(options.volume),
    type: 'square',
  })
}
