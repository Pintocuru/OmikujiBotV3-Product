// products/src/common/sounds/synth/stream/playConfirm.ts
import { clampVolume, playNotes, playTone, type SoundOptions } from '../audioCore'

/** 決定音(キラーン)。高音の分散のあと、一番高い音を響かせる */
export const playConfirm = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playNotes([2093, 2637, 3136, 4186], { stepSeconds: 0.04, durationSeconds: 0.2, volume: volume * 0.8, type: 'sine' })
  playTone({ frequency: 4186, durationSeconds: 0.6, volume: volume * 0.6, type: 'sine', delaySeconds: 0.16 })
}
