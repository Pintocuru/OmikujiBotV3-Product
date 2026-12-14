// products/src/common/sounds/audioCore.ts
// 合成音の基盤。AudioContext の共有・resume・単音/ノイズの発音・連打間隔の制限だけを持つ。
// 個別の音(playCoin など)は import した分だけがビルドに入るよう、別ファイルに分ける。

/** 合成音の標準音量(既存 mp3 と並べてうるさくない水準) */
export const DEFAULT_VOLUME = 0.18

let sharedContext: AudioContext | null = null

/** 共有 AudioContext を返す。作れない環境では null(鳴らないだけで呼び出し側は動く) */
export const getAudioContext = (): AudioContext | null => {
  try {
    sharedContext ??= new AudioContext()
    if (sharedContext.state === 'suspended') void sharedContext.resume()
    return sharedContext
  } catch {
    return null
  }
}

/** ゲーム開始などのユーザー操作時に呼ぶ。ブラウザの自動再生制限を解く */
export const resumeAudio = (): void => {
  getAudioContext()
}

/** 音量を 0〜1 に収める。NaN は標準音量 */
export const clampVolume = (volume: number | undefined): number => {
  if (volume === undefined || Number.isNaN(volume)) return DEFAULT_VOLUME
  return Math.min(1, Math.max(0, volume))
}

export type ToneOptions = {
  frequency: number
  /** 指定すると frequency からこの周波数へ指数的に変化(スイープ) */
  endFrequency?: number
  durationSeconds: number
  volume?: number
  type?: OscillatorType
  /** 今から何秒後に鳴らすか(アルペジオなど連続音用) */
  delaySeconds?: number
}

/** 単音を 1 つ鳴らす。頭と終わりに短いフェードを付けてプチ音を防ぐ */
export const playTone = (options: ToneOptions): void => {
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    const duration = Math.max(0.01, options.durationSeconds)
    const start = ctx.currentTime + Math.max(0, options.delaySeconds ?? 0)
    const peak = Math.max(clampVolume(options.volume), 0.0002)
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = options.type ?? 'sine'
    osc.frequency.setValueAtTime(Math.max(1, options.frequency), start)
    if (options.endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, options.endFrequency), start + duration)
    }
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.01, duration / 2))
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    osc.connect(gain).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + duration + 0.02)
  } catch {
    // 音が出せなくても動く
  }
}

/** 各音関数が受け取る共通オプション */
export type SoundOptions = {
  /** 0〜1。省略時は DEFAULT_VOLUME */
  volume?: number
}

/** 長さパラメータを min〜max 秒に収める。NaN・Infinity は fallback */
export const clampSeconds = (value: number | undefined, min: number, max: number, fallback: number): number => {
  if (value === undefined || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

/** 長さを指定できる音(charge・drumRoll・siren)のオプション */
export type DurationSoundOptions = SoundOptions & {
  /** 鳴らす長さ(秒)。範囲外は各音の範囲に丸める */
  durationSeconds?: number
}

/** 音階を順に鳴らす(ジングル・アルペジオ用)。stepSeconds 間隔で 1 音ずつ */
export const playNotes = (
  frequencies: readonly number[],
  options: {
    stepSeconds: number
    durationSeconds: number
    volume?: number
    type?: OscillatorType
    delaySeconds?: number
  }
): void => {
  const base = Math.max(0, options.delaySeconds ?? 0)
  frequencies.forEach((frequency, i) =>
    playTone({
      frequency,
      durationSeconds: options.durationSeconds,
      volume: options.volume,
      type: options.type,
      delaySeconds: base + i * Math.max(0, options.stepSeconds),
    })
  )
}

export type NoiseOptions = {
  durationSeconds: number
  volume?: number
  delaySeconds?: number
}

/** ホワイトノイズを短く鳴らす(打撃・ドラムロール・拍手などの素材) */
export const playNoise = (options: NoiseOptions): void => {
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    const duration = Math.max(0.01, options.durationSeconds)
    const start = ctx.currentTime + Math.max(0, options.delaySeconds ?? 0)
    const peak = Math.max(clampVolume(options.volume), 0.0002)
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration))
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    const gain = ctx.createGain()
    source.buffer = buffer
    gain.gain.setValueAtTime(peak, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    source.connect(gain).connect(ctx.destination)
    source.start(start)
  } catch {
    // 音が出せなくても動く
  }
}

const lastPlayedAt = new Map<string, number>()

/**
 * 連打の間引き。key ごとに最小間隔(ミリ秒)を空けて true を返す。
 * 例: if (!canPlay('tick', 80)) return
 */
export const canPlay = (key: string, minIntervalMs: number, now = performance.now()): boolean => {
  const last = lastPlayedAt.get(key)
  if (last !== undefined && now - last < minIntervalMs) return false
  lastPlayedAt.set(key, now)
  return true
}

/** テスト用: 共有状態を捨てる */
export const resetAudioCoreForTest = (): void => {
  sharedContext = null
  lastPlayedAt.clear()
}
