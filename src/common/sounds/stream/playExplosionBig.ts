// products/src/common/sounds/stream/playExplosionBig.ts
import { clampVolume, playNoise, playTone, type SoundOptions } from '../audioCore'

/** 大爆発。explosion(mp3)より大きく長い(ノイズを重ねて、低音が尾を引く) */
export const playExplosionBig = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  playNoise({ durationSeconds: 0.6, volume })
  playNoise({ durationSeconds: 0.9, volume: volume * 0.7, delaySeconds: 0.08 })
  playTone({ frequency: 120, endFrequency: 30, durationSeconds: 1.1, volume, type: 'sawtooth' })
  playTone({
    frequency: 70,
    endFrequency: 25,
    durationSeconds: 1.4,
    volume: volume * 0.8,
    type: 'sine',
    delaySeconds: 0.1,
  })
}
