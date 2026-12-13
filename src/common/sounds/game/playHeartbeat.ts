// products/src/common/sounds/synth/game/playHeartbeat.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 緊張・残りわずか。低い鼓動 2 連(ドクン、ドクン) */
export const playHeartbeat = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playTone({ frequency: 90, endFrequency: 45, durationSeconds: 0.14, volume, type: 'sine' })
  playTone({ frequency: 80, endFrequency: 40, durationSeconds: 0.12, volume: volume * 0.8, type: 'sine', delaySeconds: 0.2 })
}
