// products/src/common/sounds/synth/game/playMagic.ts
import { clampVolume, playNotes, type SoundOptions } from '../audioCore'

const SCALE = [1047, 1319, 1568, 1760, 2093, 2637, 3136]

/** 魔法・神秘。キラキラした分散和音(わずかにずらした 2 層で揺らぎを出す) */
export const playMagic = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playNotes(SCALE, { stepSeconds: 0.055, durationSeconds: 0.35, volume, type: 'sine' })
  playNotes(
    SCALE.map((f) => f * 1.006),
    { stepSeconds: 0.055, durationSeconds: 0.3, volume: volume * 0.5, type: 'triangle', delaySeconds: 0.02 }
  )
}
