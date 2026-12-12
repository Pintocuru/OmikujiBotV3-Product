// products/src/console/game/OshikuraChain/render/OshikuraChainAudio.ts
// 効果音の読み込み・再生。盤面の描画やゲーム進行から独立させる。
import { Sound } from 'excalibur'
import { getSoundPath } from '@/common/AppEnv'
import { resolveAsset } from '@/common/sounds'
import { MAX_CONCURRENT_PER_SOUND, SOUND_FILES, SOUND_MIN_INTERVAL_SECONDS, type SoundKey } from './stageSounds'

/** ブラウザの音 (Web Audio) の AudioContext。素材の効果音とは別に、1 つを使い回す */
let sharedAudio: AudioContext | null = null

const audioContext = (): AudioContext => {
  sharedAudio ??= new AudioContext()
  if (sharedAudio.state === 'suspended') void sharedAudio.resume()
  return sharedAudio
}

/** ゲーム開始の操作 (クリック) のときに呼ぶ。ブラウザの自動再生制限を解く */
export const resumeToneAudio = (): void => {
  try {
    audioContext()
  } catch {
    // 音が出せなくても、ゲームは動く
  }
}

/**
 * ブラウザの音を 1 つ鳴らす (素材なし)。残り時間の警告ビープと、ボスラッシュの階音で使う。
 * 頭と終わりに短いフェードを付けて、プチ音を防ぐ。音が出せない環境では、鳴らないだけでゲームは動く
 */
export const playTone = (options: {
  frequency: number
  durationSeconds: number
  volume: number
  type?: OscillatorType
  delaySeconds?: number
}): void => {
  try {
    const audio = audioContext()
    const start = audio.currentTime + Math.max(0, options.delaySeconds ?? 0)
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = options.type ?? 'sine'
    oscillator.frequency.value = options.frequency
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(Math.max(options.volume, 0.0002), start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + options.durationSeconds)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + options.durationSeconds + 0.02)
  } catch {
    // 音が出せなくても、ゲームは動く
  }
}

export class OshikuraChainAudio {
  /** 読み込めた効果音 (素材がないものは null。一度だけ試して、再試行しない) */
  private readonly sounds = new Map<SoundKey, Sound | null>()
  /** 音ごとに最後に鳴らした時刻 (performance.now のミリ秒。最小間隔の判定用) */
  private readonly lastPlayedAt = new Map<SoundKey, number>()

  constructor() {
    this.loadSounds()
  }

  dispose(): void {
    // AudioContext は playTone と共通で使い回すので、ここでは閉じない
  }

  private loadSounds(): void {
    for (const key of Object.keys(SOUND_FILES) as SoundKey[]) {
      const { file } = SOUND_FILES[key]
      const url = resolveAsset(getSoundPath(`core/${file}`))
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
    if (sound) {
      void sound.play({ volume: SOUND_FILES[key].volume })
    } else if (sound === null && key === 'wordBlast') {
      // 素材 (explosion.mp3) がなければ、ブラウザの音で代わりに鳴らす
      this.playBlastFallback()
    }
  }

  /** 爆発の代わりの音: 低く落ちていく音と、短いノイズ (素材なし) */
  private playBlastFallback(): void {
    try {
      const audio = audioContext()
      const now = audio.currentTime
      const length = 0.5
      const noise = audio.createBuffer(1, Math.floor(audio.sampleRate * length), audio.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
      const source = audio.createBufferSource()
      source.buffer = noise
      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(1800, now)
      filter.frequency.exponentialRampToValueAtTime(200, now + length)
      const noiseGain = audio.createGain()
      noiseGain.gain.setValueAtTime(0.5, now)
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + length)
      source.connect(filter).connect(noiseGain).connect(audio.destination)
      source.start(now)

      const boom = audio.createOscillator()
      const boomGain = audio.createGain()
      boom.type = 'sine'
      boom.frequency.setValueAtTime(170, now)
      boom.frequency.exponentialRampToValueAtTime(38, now + length)
      boomGain.gain.setValueAtTime(0.5, now)
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + length)
      boom.connect(boomGain).connect(audio.destination)
      boom.start(now)
      boom.stop(now + length + 0.02)
    } catch {
      // 音が出せなくても、ゲームは動く
    }
  }

  /** 音階の音 (素材なし。三角波を、短く鳴らす)。共通の playTone に寄せる */
  playNote(frequency: number, delaySeconds: number): void {
    playTone({ frequency, durationSeconds: 0.28, volume: 0.22, type: 'triangle', delaySeconds })
  }
}
