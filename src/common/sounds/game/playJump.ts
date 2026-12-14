// products/src/common/sounds/game/playJump.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** ジャンプ・打ち上げ。短い上昇スイープ */
export const playJump = (options: SoundOptions = {}): void => {
  playTone({
    frequency: 280,
    endFrequency: 720,
    durationSeconds: 0.14,
    volume: clampVolume(options.volume),
    type: 'square',
  })
}
