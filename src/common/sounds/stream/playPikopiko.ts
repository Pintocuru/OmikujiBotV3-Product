// products/src/common/sounds/stream/playPikopiko.ts
import { clampSeconds, clampVolume, playTone, type SoundOptions } from '../audioCore'

export type PikopikoOptions = SoundOptions & {
  /** 連打の回数(1〜30、既定 6) */
  count?: number
}

/** 電子音の連打(ゲームウォッチ風)。高低 2 音を交互に短く鳴らす */
export const playPikopiko = (options: PikopikoOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const count = Math.floor(clampSeconds(options.count, 1, 30, 6))
  for (let i = 0; i < count; i++) {
    playTone({
      frequency: i % 2 === 0 ? 1568 : 1319,
      durationSeconds: 0.05,
      volume,
      type: 'square',
      delaySeconds: i * 0.08,
    })
  }
}
