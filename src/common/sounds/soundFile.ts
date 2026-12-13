// products/src/common/sounds/soundFile.ts
// 素材ファイル(mp3 など)の再生。合成音と同じく volume(0〜1)だけで鳴らせるようにして、SoundTest のカタログに並べる
import { getSoundPath } from '@/common/AppEnv'
import { resolveAsset } from '@/common/sounds'

export type SoundFileOptions = { volume?: number }

/** 音量を 0〜1 に丸める(未指定・不正値は素材そのままの音量 = 1) */
const toVolume = (volume: number | undefined): number =>
  typeof volume === 'number' && Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 1

/**
 * sounds/ からの相対パス(例: 'core/cute.mp3')を鳴らす。
 * 素材がない・再生できない環境でも例外にせず、鳴らないだけにする(合成音と同じ)
 */
export const playSoundFile = (file: string, options: SoundFileOptions = {}): void => {
  try {
    const audio = new Audio(resolveAsset(getSoundPath(file)))
    audio.volume = toVolume(options.volume)
    audio.play().catch((e) => console.warn(`[sound] 再生できませんでした: ${file}`, e))
  } catch {
    // 音が出せなくても、呼び出し側は動く
  }
}
