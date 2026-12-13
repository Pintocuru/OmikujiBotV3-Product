// products/src/common/sounds/synth/stream/playDokidoki.ts
import { clampSeconds, clampVolume, playTone, type SoundOptions } from '../audioCore'

export type DokidokiOptions = SoundOptions & {
  /** ドキドキの回数(1〜20、既定 4) */
  beats?: number
  /** 1 回ごとの間隔(秒)。既定 0.5、0.25〜3 に丸める */
  intervalSeconds?: number
}

/** ドキドキ。鼓動(ドクン・ドクン)を intervalSeconds ごとに beats 回繰り返す */
export const playDokidoki = (options: DokidokiOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const beats = Math.floor(clampSeconds(options.beats, 1, 20, 4))
  const interval = clampSeconds(options.intervalSeconds, 0.25, 3, 0.5)
  for (let i = 0; i < beats; i++) {
    const base = i * interval
    playTone({ frequency: 95, endFrequency: 45, durationSeconds: 0.12, volume, type: 'sine', delaySeconds: base })
    playTone({ frequency: 85, endFrequency: 40, durationSeconds: 0.1, volume: volume * 0.75, type: 'sine', delaySeconds: base + 0.16 })
  }
}
