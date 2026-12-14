// products/src/common/sounds/scale.ts
// 音階を扱う部品。「0.5 秒ごとに 1 つ音を上げて鳴らす」用途(ゲームの段階演出など)
import { clampSeconds, clampVolume, playTone, type SoundOptions } from './audioCore'

export type ScaleName = 'major' | 'minor' | 'pentatonic' | 'chromatic'

/** 各音階の根音からの半音数 */
export const SCALE_INTERVALS: Record<ScaleName, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  pentatonic: [0, 2, 4, 7, 9],
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
}

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** 'C4'・'F#3'・'Bb4' を周波数(Hz)にする。A4 = 440Hz。読めなければ null */
export const noteFrequency = (name: string): number | null => {
  const match = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name.trim())
  if (!match) return null
  const semitone = SEMITONES[match[1].toUpperCase()] + (match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0)
  const octave = Number(match[3])
  const midi = 12 * (octave + 1) + semitone
  return 440 * 2 ** ((midi - 69) / 12)
}

/** 根音から degree 段目(0 始まり、音階の長さを超えたら次のオクターブ)の周波数 */
export const scaleFrequency = (root: number, scale: ScaleName, degree: number): number => {
  const intervals = SCALE_INTERVALS[scale]
  const safe = Number.isFinite(degree) ? Math.max(0, Math.floor(degree)) : 0
  const octave = Math.floor(safe / intervals.length)
  return root * 2 ** ((intervals[safe % intervals.length] + 12 * octave) / 12)
}

export type ScaleOptions = SoundOptions & {
  /** 根音。'C4' のような音名か周波数(Hz)。読めなければ C4 */
  root?: string | number
  scale?: ScaleName
  /** 1 音ごとの間隔(秒)。既定 0.5、0.05〜10 に丸める */
  intervalSeconds?: number
  /** 1 音の長さ(秒)。省略時は間隔と 0.4 秒の短いほう */
  durationSeconds?: number
  type?: OscillatorType
}

const DEFAULT_ROOT = 261.63
const MAX_STEPS = 48

const resolveRoot = (root: string | number | undefined): number => {
  if (typeof root === 'number') return Number.isFinite(root) && root > 0 ? root : DEFAULT_ROOT
  if (typeof root === 'string') return noteFrequency(root) ?? DEFAULT_ROOT
  return DEFAULT_ROOT
}

const resolve = (options: ScaleOptions) => {
  const interval = clampSeconds(options.intervalSeconds, 0.05, 10, 0.5)
  return {
    root: resolveRoot(options.root),
    scale: options.scale ?? 'major',
    interval,
    duration: clampSeconds(options.durationSeconds, 0.02, 10, Math.min(0.4, interval)),
    volume: clampVolume(options.volume),
    type: options.type ?? 'triangle',
  }
}

/** 0.5 秒(intervalSeconds)ごとに 1 音ずつ上げながら steps 個を一度に予約して鳴らす(1〜48) */
export const playRisingScale = (steps: number, options: ScaleOptions = {}): void => {
  const o = resolve(options)
  const count = Number.isFinite(steps) ? Math.min(MAX_STEPS, Math.max(1, Math.floor(steps))) : 1
  for (let i = 0; i < count; i++) {
    playTone({
      frequency: scaleFrequency(o.root, o.scale, i),
      durationSeconds: o.duration,
      volume: o.volume,
      type: o.type,
      delaySeconds: i * o.interval,
    })
  }
}

export type ScaleStepper = {
  /** 今の段の音を 1 つ鳴らし、次の呼び出しで 1 段上げる(maxDegree で頭打ち) */
  next: (options?: SoundOptions) => void
  /** 最初の段に戻す */
  reset: () => void
  /** 次に鳴る段(0 始まり) */
  readonly degree: number
}

/**
 * 呼ぶたびに 1 つずつ音が上がる発音器。タイマーなど呼び出し側のタイミング(0.5 秒ごとなど)で next() を呼ぶ。
 * 例: const stepper = createScaleStepper(); setInterval(() => stepper.next(), 500)
 */
export const createScaleStepper = (options: ScaleOptions & { maxDegree?: number } = {}): ScaleStepper => {
  const o = resolve(options)
  const max = Number.isFinite(options.maxDegree)
    ? Math.min(MAX_STEPS, Math.max(0, Math.floor(options.maxDegree as number)))
    : 14
  let degree = 0
  return {
    next: (nextOptions) => {
      const volume = nextOptions?.volume === undefined ? o.volume : clampVolume(nextOptions.volume)
      playTone({
        frequency: scaleFrequency(o.root, o.scale, degree),
        durationSeconds: o.duration,
        volume,
        type: o.type,
      })
      degree = Math.min(max, degree + 1)
    },
    reset: () => {
      degree = 0
    },
    get degree() {
      return degree
    },
  }
}
