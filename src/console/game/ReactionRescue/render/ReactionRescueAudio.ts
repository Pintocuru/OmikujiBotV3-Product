// products/src/console/game/ReactionRescue/render/ReactionRescueAudio.ts
// 電子音 (Web Audio の合成。mp3 の素材なし)。音が出せない環境でも、ゲームは動く。
// 将来 mp3 に差し替えるときは、この 1 ファイルの play* だけを置き換える

let audioCtx: AudioContext | null = null

const context = (): AudioContext => {
  audioCtx ??= new AudioContext()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

/** ゲーム開始の操作 (クリック) のときに呼ぶ。ブラウザの自動再生制限を解く */
export const resumeAudio = (): void => {
  try {
    context()
  } catch {
    // 音が出せなくても、ゲームは動く
  }
}

type Tone = {
  frequency: number
  seconds: number
  volume: number
  type?: OscillatorType
  delay?: number
  slideTo?: number
}

const tone = (options: Tone): void => {
  try {
    const audio = context()
    const start = audio.currentTime + (options.delay ?? 0)
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = options.type ?? 'square'
    oscillator.frequency.setValueAtTime(options.frequency, start)
    if (options.slideTo) oscillator.frequency.exponentialRampToValueAtTime(options.slideTo, start + options.seconds)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(Math.max(options.volume, 0.0002), start + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + options.seconds)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + options.seconds + 0.02)
  } catch {
    // 音が出せなくても、ゲームは動く
  }
}

/** ノイズ (爆発用)。低域を残して、ドスンとした音にする */
const noise = (seconds: number, volume: number, delay = 0): void => {
  try {
    const audio = context()
    const length = Math.floor(audio.sampleRate * seconds)
    const buffer = audio.createBuffer(1, length, audio.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length)
    const source = audio.createBufferSource()
    const filter = audio.createBiquadFilter()
    const gain = audio.createGain()
    source.buffer = buffer
    filter.type = 'lowpass'
    filter.frequency.value = 900
    gain.gain.value = volume
    source.connect(filter).connect(gain).connect(audio.destination)
    source.start(audio.currentTime + delay)
  } catch {
    // 音が出せなくても、ゲームは動く
  }
}

/** 音階 (ドレミファソラシド…): 値が大きいほど高い */
const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5]

export const playSpawn = (tier: number): void => tone({ frequency: 330 + tier * 80, seconds: 0.06, volume: 0.05 })
export const playReturn = (): void => {
  tone({ frequency: 440, seconds: 0.05, volume: 0.07 })
  tone({ frequency: 660, seconds: 0.07, volume: 0.07, delay: 0.05 })
}
export const playAbsorb = (index: number): void =>
  tone({ frequency: SCALE[Math.min(index, SCALE.length - 1)], seconds: 0.08, volume: 0.06, delay: 0.02 })
export const playFilter = (good: boolean): void =>
  tone({ frequency: good ? 1200 : 300, seconds: 0.05, volume: 0.04, type: 'triangle' })
export const playVanish = (): void =>
  tone({ frequency: 700, slideTo: 90, seconds: 0.25, volume: 0.07, type: 'sawtooth' })
export const playScore = (value: number): void => {
  const steps = Math.min(SCALE.length, 2 + Math.floor(Math.log10(Math.max(1, value)) * 2))
  for (let i = 0; i < steps; i++) tone({ frequency: SCALE[i], seconds: 0.07, volume: 0.07, delay: i * 0.05 })
}
export const playExplosion = (strength: number): void => {
  noise(0.35 + strength * 0.1, 0.35)
  tone({ frequency: 140, slideTo: 40, seconds: 0.3, volume: 0.12, type: 'sawtooth' })
}
export const playGameOver = (): void => {
  for (let i = 0; i < 4; i++) tone({ frequency: 440 - i * 70, seconds: 0.18, volume: 0.08, delay: i * 0.18 })
}
