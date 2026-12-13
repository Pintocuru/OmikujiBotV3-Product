// products/src/common/sounds/synth/game/playAlarm.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 警告・危険接近。サイレン風の上下(2 往復、約 1 秒) */
export const playAlarm = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  for (let i = 0; i < 4; i++) {
    const up = i % 2 === 0
    playTone({
      frequency: up ? 600 : 900,
      endFrequency: up ? 900 : 600,
      durationSeconds: 0.25,
      volume,
      type: 'square',
      delaySeconds: i * 0.25
    })
  }
}
