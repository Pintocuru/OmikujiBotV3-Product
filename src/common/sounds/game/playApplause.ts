// products/src/common/sounds/synth/game/playApplause.ts
import { clampSeconds, clampVolume, playNoise, type DurationSoundOptions } from '../audioCore'

export const APPLAUSE_MIN_SECONDS = 0.5
export const APPLAUSE_MAX_SECONDS = 8

/** 拍手(合成)。短いノイズをランダムな間隔・強さでたくさん重ねる。簡易版なので、聞いて合わなければ見送り可 */
export const playApplause = (options: DurationSoundOptions = {}): void => {
  const volume = clampVolume(options.volume)
  const seconds = clampSeconds(options.durationSeconds, APPLAUSE_MIN_SECONDS, APPLAUSE_MAX_SECONDS, 2)
  const hits = Math.floor(seconds * 30)
  for (let i = 0; i < hits; i++) {
    const position = i / hits
    // 最初に立ち上がり、最後に向けて減衰する
    const envelope = Math.min(1, position * 6) * (1 - position * 0.7)
    playNoise({
      durationSeconds: 0.03 + Math.random() * 0.03,
      volume: volume * 0.5 * envelope * (0.4 + Math.random() * 0.6),
      delaySeconds: Math.random() * seconds
    })
  }
}
