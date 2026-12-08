// products/src/console/control/DeadAir/scripts/state.ts
// Console の状態から、共有ステート (DeadAirStateType) の値を組み立てる (純粋関数)
import { DEAD_AIR_STATE_VERSION, type DeadAirStateType } from '@product/types/ui'
import type { DeadAirEngineConfig, DeadAirEngineState } from './deadAirEngine'
import { bonusFraction } from './deadAirEngine'

const LABEL_MAX = 40

export type BuildStateInput = {
  sessionId: string
  seq: number
  engine: DeadAirEngineState
  config: DeadAirEngineConfig
  /** 表示だけするカウンター。値がまだない (取得できていない) ときは 0 として送る */
  optional: { label: string; value: number | undefined } | null
}

const round1 = (value: number) => Math.round(value * 10) / 10

export const buildDeadAirState = ({ sessionId, seq, engine, config, optional }: BuildStateInput): DeadAirStateType => ({
  v: DEAD_AIR_STATE_VERSION,
  sessionId,
  seq,
  phase: engine.phase,
  remainSeconds: Math.min(Math.max(round1(engine.remainSeconds), 0), config.maxSeconds),
  speed: engine.speed,
  lives: engine.lives,
  initialLives: config.initialLives,
  bonusEnabled: config.bonusEnabled,
  bonusFraction: Math.round(bonusFraction(engine, config) * 100) / 100,
  optional: optional
    ? {
        label: optional.label.slice(0, LABEL_MAX),
        value: Math.max(Math.floor(Number.isFinite(optional.value) ? (optional.value as number) : 0), 0),
      }
    : null,
})
