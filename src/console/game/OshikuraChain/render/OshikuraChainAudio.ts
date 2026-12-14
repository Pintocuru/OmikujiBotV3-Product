// products/src/console/game/OshikuraChain/render/OshikuraChainAudio.ts
// 効果音の読み込み・再生。盤面の描画やゲーム進行から独立させる。
// 素材の定義は SoundTest と共有 (stageSounds.ts → common/sounds/soundFileDefs.ts)。ブラウザの合成音は common/sounds/audioCore に任せる
import { Sound } from 'excalibur'
import { getSoundPath } from '@/common/AppEnv'
import { resolveAsset } from '@/common/sounds'
import { playTone } from '@product/common/sounds/audioCore'
import {
  MAX_CONCURRENT_PER_SOUND,
  SOUND_MIN_INTERVAL_SECONDS,
  SOUND_SOURCES,
  soundFileOf,
  type SoundKey,
} from './stageSounds'

export class OshikuraChainAudio {
  /** 読み込めた効果音 (素材がないものは null。一度だけ試して、再試行しない) */
  private readonly sounds = new Map<SoundKey, Sound | null>()
  /** 音ごとに最後に鳴らした時刻 (performance.now のミリ秒。最小間隔の判定用) */
  private readonly lastPlayedAt = new Map<SoundKey, number>()

  constructor() {
    this.loadSounds()
  }

  dispose(): void {
    // AudioContext は common/sounds/audioCore と共通で使い回すので、ここでは閉じない
  }

  private loadSounds(): void {
    for (const key of Object.keys(SOUND_SOURCES) as SoundKey[]) {
      const { file } = soundFileOf(key)
      const url = resolveAsset(getSoundPath(file))
      const sound = new Sound({ paths: [url], maxConcurrentTracks: MAX_CONCURRENT_PER_SOUND })
      sound
        .load()
        .then(() => this.sounds.set(key, sound))
        .catch(() => {
          // 素材がなくても、音が鳴らないだけでゲームは動く
          this.sounds.set(key, null)
          console.warn(`[OshikuraChain] 効果音を読み込めませんでした: ${url}`)
        })
    }
  }

  play(key: SoundKey): void {
    const minInterval = SOUND_MIN_INTERVAL_SECONDS[key]
    if (minInterval !== undefined) {
      const now = performance.now()
      if (now - (this.lastPlayedAt.get(key) ?? -Infinity) < minInterval * 1000) return
      this.lastPlayedAt.set(key, now)
    }
    const sound = this.sounds.get(key)
    if (sound) void sound.play({ volume: soundFileOf(key).volume })
  }

  /** 音階の音 (素材なし。三角波を、短く鳴らす) */
  playNote(frequency: number, delaySeconds: number): void {
    playTone({ frequency, durationSeconds: 0.28, volume: 0.22, type: 'triangle', delaySeconds })
  }
}
