// products/src/console/control/DeadAir/scripts/counterRules.ts
// カウンターの値から、自動ルールの発動回数を出す (純粋関数)
//
// - 基準は「開始した時点の値」。それ以前の視聴者数などは、増加に数えない
// - 進み具合 (progress) は、開始時点からの増加の「最大値」。値が下がったあとの再上昇では、二重に発動しない
//   (増減する viewer / upVote が、閾値の境目をまたいで揺れるたびに発動するのを防ぐ。reaction のような累計値は、単調に増えるので同じ式でよい)
// - 開始前・一時停止中・ゲームオーバー中は、効果を適用しない。増加は捨てて、基準だけを追従させる
import type { DeadAirRule } from './deadAirConfig'
import { DEAD_AIR_COUNTER_KEYS, type DeadAirCounterKey } from './deadAirConstants'

export type CounterSnapshot = Partial<Record<DeadAirCounterKey, number>>

export type CounterTracker = {
  /** 基準値。値を 1 回も受け取っていないキーは、まだない */
  baseline: CounterSnapshot
  /** 基準からの増加の最大値 */
  progress: CounterSnapshot
}

/** 1 回の観測で、1 つのルールが発動できる上限 (値が急に飛んでも、効果が暴走しないように) */
export const MAX_FIRES_PER_OBSERVATION = 100

const definedValue = (value: number | undefined): value is number => typeof value === 'number' && Number.isFinite(value)

/** 開始時点の値を基準にした、追跡の初期状態 (値のないキーは、最初の値を受け取った時点を基準にする) */
export const createTracker = (current: CounterSnapshot = {}): CounterTracker => {
  const baseline: CounterSnapshot = {}
  const progress: CounterSnapshot = {}
  for (const key of DEAD_AIR_COUNTER_KEYS) {
    const value = current[key]
    if (definedValue(value)) {
      baseline[key] = value
      progress[key] = 0
    }
  }
  return { baseline, progress }
}

export type ObserveResult = {
  tracker: CounterTracker
  /** 発動したルール (複数回発動したルールは、その回数ぶん並ぶ) */
  fired: DeadAirRule[]
}

/**
 * 最新のカウンターを観測する
 * @param active 進行中 (running) か。false のときは、効果を出さず、基準だけを追従させる
 */
export const observeCounters = (
  tracker: CounterTracker,
  current: CounterSnapshot,
  rules: readonly DeadAirRule[],
  active: boolean
): ObserveResult => {
  const baseline: CounterSnapshot = { ...tracker.baseline }
  const progress: CounterSnapshot = { ...tracker.progress }
  const fired: DeadAirRule[] = []

  for (const key of DEAD_AIR_COUNTER_KEYS) {
    const value = current[key]
    if (!definedValue(value)) continue

    // 初めて値を受け取ったキーは、その値を基準にする (取得完了時の初期値を、増加扱いしない)
    if (!definedValue(baseline[key])) {
      baseline[key] = value
      progress[key] = 0
      continue
    }

    const before = progress[key] ?? 0
    if (!active) {
      baseline[key] = value - before
      continue
    }

    const after = Math.max(before, value - (baseline[key] as number))
    progress[key] = after
    if (after === before) continue

    for (const rule of rules) {
      if (rule.counterKey !== key) continue
      const times = Math.min(
        Math.floor(after / rule.threshold) - Math.floor(before / rule.threshold),
        MAX_FIRES_PER_OBSERVATION
      )
      for (let i = 0; i < times; i++) fired.push(rule)
    }
  }

  return { tracker: { baseline, progress }, fired }
}
