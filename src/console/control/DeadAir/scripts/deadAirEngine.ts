// products/src/console/control/DeadAir/scripts/deadAirEngine.ts
// DeadAir の進行 (純粋関数)。状態を受け取り、新しい状態を返す。タイマーや購読は composable 側が持つ
import type { DeadAirPhase } from '@product/types/ui'
import { MIN_REMAIN_SECONDS } from './deadAirConstants'
import type { DeadAirConfig, DeadAirRule } from './deadAirConfig'

export type DeadAirEngineState = {
  phase: DeadAirPhase
  /** 残り時間 (秒) */
  remainSeconds: number
  lives: number
  /** 貯まっているボーナス (秒)。残り時間の上限ぶんで、ライフ +1 */
  bonusSeconds: number
  /** 倍速 */
  speed: number
}

/** 進行に使う設定 (秒に直したもの) */
export type DeadAirEngineConfig = {
  maxSeconds: number
  initialLives: number
  bonusEnabled: boolean
}

export const toEngineConfig = (
  config: Pick<DeadAirConfig, 'initialMinutes' | 'initialLives' | 'bonusEnabled'>
): DeadAirEngineConfig => ({
  maxSeconds: config.initialMinutes * 60,
  initialLives: config.initialLives,
  bonusEnabled: config.bonusEnabled,
})

/** 開始前の状態 (満タンの時間とライフ) */
export const createInitialState = (cfg: DeadAirEngineConfig): DeadAirEngineState => ({
  phase: 'ready',
  remainSeconds: cfg.maxSeconds,
  lives: cfg.initialLives,
  bonusSeconds: 0,
  speed: 1,
})

const isActive = (s: DeadAirEngineState) => s.phase === 'running' || s.phase === 'paused'

/** ミス: ライフ -1、時間は満タン、ボーナスは 0。ライフが 0 になったらゲームオーバー */
export const loseLife = (s: DeadAirEngineState, cfg: DeadAirEngineConfig): DeadAirEngineState => {
  if (!isActive(s)) return s
  const lives = Math.max(s.lives - 1, 0)
  if (lives === 0) return { ...s, phase: 'gameOver', lives: 0, remainSeconds: 0, bonusSeconds: 0 }
  return { ...s, lives, remainSeconds: cfg.maxSeconds, bonusSeconds: 0 }
}

/**
 * 実時間 dtSeconds ぶん進める (running のときだけ)。
 * 長く止まったあとでも、ミスは 1 回で止める (続けて何回もライフが減らないように)
 */
export const tick = (s: DeadAirEngineState, cfg: DeadAirEngineConfig, dtSeconds: number): DeadAirEngineState => {
  if (s.phase !== 'running' || dtSeconds <= 0) return s
  const remainSeconds = s.remainSeconds - dtSeconds * Math.max(s.speed, 0)
  if (remainSeconds <= 0) return loseLife({ ...s, remainSeconds: 0 }, cfg)
  return { ...s, remainSeconds }
}

export const start = (s: DeadAirEngineState): DeadAirEngineState =>
  s.phase === 'ready' ? { ...s, phase: 'running' } : s
export const pause = (s: DeadAirEngineState): DeadAirEngineState =>
  s.phase === 'running' ? { ...s, phase: 'paused' } : s
export const resume = (s: DeadAirEngineState): DeadAirEngineState =>
  s.phase === 'paused' ? { ...s, phase: 'running' } : s

/** 復活: ライフ lives (1〜初期ライフ)、時間は満タンで running に戻る */
export const revive = (
  s: DeadAirEngineState,
  cfg: DeadAirEngineConfig,
  lives = cfg.initialLives
): DeadAirEngineState => {
  if (s.phase !== 'gameOver') return s
  const clamped = Math.min(Math.max(Math.round(lives), 1), cfg.initialLives)
  return { ...s, phase: 'running', lives: clamped, remainSeconds: cfg.maxSeconds, bonusSeconds: 0 }
}

/** ライフを増やす (初期ライフが上限) */
export const addLife = (s: DeadAirEngineState, cfg: DeadAirEngineConfig, amount = 1): DeadAirEngineState => {
  if (!isActive(s)) return s
  return { ...s, lives: Math.min(s.lives + amount, cfg.initialLives) }
}

/**
 * 時間を増やす。上限を超えたぶんは、ボーナスが有効なら貯め、満タンでライフ +1 (上限は初期ライフ)
 * 自動ルールの「時間回復」と、手動の「時間 +」で共通
 */
export const addTime = (s: DeadAirEngineState, cfg: DeadAirEngineConfig, seconds: number): DeadAirEngineState => {
  if (!isActive(s) || seconds <= 0) return s
  const next = s.remainSeconds + seconds
  if (next <= cfg.maxSeconds) return { ...s, remainSeconds: next }
  if (!cfg.bonusEnabled) return { ...s, remainSeconds: cfg.maxSeconds }

  let bonusSeconds = s.bonusSeconds + (next - cfg.maxSeconds)
  let lives = s.lives
  while (bonusSeconds >= cfg.maxSeconds) {
    bonusSeconds -= cfg.maxSeconds
    lives = Math.min(lives + 1, cfg.initialLives)
  }
  return { ...s, remainSeconds: cfg.maxSeconds, bonusSeconds, lives }
}

/** 時間を減らす。残り 1 秒を下回らない (失うときは「ミス」を使う) */
export const subtractTime = (s: DeadAirEngineState, seconds: number): DeadAirEngineState => {
  if (!isActive(s) || seconds <= 0) return s
  const floor = Math.min(s.remainSeconds, MIN_REMAIN_SECONDS)
  return { ...s, remainSeconds: Math.max(s.remainSeconds - seconds, floor) }
}

export const setSpeed = (s: DeadAirEngineState, speed: number): DeadAirEngineState =>
  s.phase === 'running' || s.phase === 'paused' ? { ...s, speed } : s

/** 自動ルールの効果を適用する */
export const applyRule = (
  s: DeadAirEngineState,
  cfg: DeadAirEngineConfig,
  rule: Pick<DeadAirRule, 'effect' | 'value'>
) => (rule.effect === 'timer' ? addTime(s, cfg, rule.value * 60) : addLife(s, cfg, rule.value))

/** 画面に出す、0〜1 のボーナスの貯まり具合 */
export const bonusFraction = (s: DeadAirEngineState, cfg: DeadAirEngineConfig): number =>
  cfg.bonusEnabled && cfg.maxSeconds > 0 ? Math.min(s.bonusSeconds / cfg.maxSeconds, 1) : 0
