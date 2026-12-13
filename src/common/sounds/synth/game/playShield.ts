// products/src/common/sounds/synth/game/playShield.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 防御・ガード。金属的な短音(整数倍でない 2 音を重ねる) */
export const playShield = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playTone({ frequency: 1200, durationSeconds: 0.2, volume, type: 'triangle' })
  playTone({ frequency: 2410, durationSeconds: 0.3, volume: volume * 0.6, type: 'sine' })
}
