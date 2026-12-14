// products/src/common/sounds/game/playCharge.ts
import { clampSeconds, clampVolume, playTone, type DurationSoundOptions } from '../audioCore'

export const CHARGE_MIN_SECONDS = 0.1
export const CHARGE_MAX_SECONDS = 10

/** 溜め・チャージ。上昇し続ける音(既定 1 秒、0.1〜10 秒)。終わったら playRelease で解放する */
export const playCharge = (options: DurationSoundOptions = {}): void => {
  const seconds = clampSeconds(options.durationSeconds, CHARGE_MIN_SECONDS, CHARGE_MAX_SECONDS, 1)
  playTone({
    frequency: 200,
    endFrequency: 1600,
    durationSeconds: seconds,
    volume: clampVolume(options.volume) * 0.8,
    type: 'sawtooth',
  })
}
