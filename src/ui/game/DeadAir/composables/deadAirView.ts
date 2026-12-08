// products/src/ui/game/DeadAir/composables/deadAirView.ts
// 共有ステート (Console が預けた値) から、表示コンポーネントへ渡す値を作る (純粋関数)
import {
  formatDeadAirTime,
  isDeadAirCritical,
  isDeadAirWarning,
  toDeadAirDisplayPhase,
  type DeadAirDisplayPhase,
  type DeadAirStateType,
} from '@product/types/ui'

/** ハートビートがこの時間 (ミリ秒) 途絶えたら、console が閉じたとみなして、残り時間の補間を止める */
export const DEAD_AIR_STALE_MS = 15_000

export type DeadAirView = {
  phase: DeadAirDisplayPhase
  formattedTime: string
  isWarning: boolean
  isCritical: boolean
  currentLives: number
  lifeFraction: number
  bonusEnabled: boolean
  bonusFraction: number
  optionalValue: number | null
  optionalLabel: string
}

/**
 * 残り時間を、受け取ってからの経過ぶんだけ進める (running のときだけ。倍速も反映)
 * 途絶したあとは、DEAD_AIR_STALE_MS ぶん進んだ値で止める
 */
export const interpolateRemain = (state: DeadAirStateType, elapsedMs: number): number => {
  if (state.phase !== 'running') return state.remainSeconds
  const elapsed = Math.min(Math.max(elapsedMs, 0), DEAD_AIR_STALE_MS)
  return Math.max(state.remainSeconds - (elapsed / 1000) * state.speed, 0)
}

export const toDeadAirView = (state: DeadAirStateType, elapsedMs: number): DeadAirView => {
  const remain = interpolateRemain(state, elapsedMs)
  // ゲームオーバー以外 (一時停止中も) は、残り時間に応じて、警告の見た目を出す
  const counting = state.phase === 'running' || state.phase === 'paused'
  return {
    phase: toDeadAirDisplayPhase(state.phase),
    formattedTime: formatDeadAirTime(remain),
    isWarning: counting && isDeadAirWarning(remain),
    isCritical: counting && isDeadAirCritical(remain),
    currentLives: state.lives,
    lifeFraction: state.initialLives > 0 ? Math.min(state.lives / state.initialLives, 1) : 0,
    bonusEnabled: state.bonusEnabled,
    bonusFraction: state.bonusFraction,
    optionalValue: state.optional ? state.optional.value : null,
    optionalLabel: state.optional ? state.optional.label : '',
  }
}
