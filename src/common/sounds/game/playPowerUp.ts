// products/src/common/sounds/game/playPowerUp.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** パワーアップ・強化。音程を上げながら 3 回駆け上がるスイープ */
export const playPowerUp = (options: SoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const sweeps: [number, number][] = [
    [262, 523],
    [392, 784],
    [523, 1047],
  ]
  sweeps.forEach(([from, to], i) =>
    playTone({
      frequency: from,
      endFrequency: to,
      durationSeconds: 0.14 + i * 0.04,
      volume,
      type: 'square',
      delaySeconds: i * 0.14,
    })
  )
}
