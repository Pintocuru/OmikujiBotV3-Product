// products/src/types/ui/game/DeadAirState.ts
// DeadAir (Console) と DeadAir (OBS 側の UI) が、共有ステート API (live-state) で受け渡す値と、
// 両方が使う表示まわりの定数・関数。Console が書き、UI は読むだけ。
import { z } from 'zod'

/** 共有ステートのキー */
export const DEAD_AIR_STATE_KEY = 'deadAir'

/** 値のバージョン。形を変えるときは上げる (UI は、知らない版を静かに無視する) */
export const DEAD_AIR_STATE_VERSION = 1

/** Console の状態 */
export const deadAirPhases = ['ready', 'running', 'paused', 'gameOver'] as const
export type DeadAirPhase = (typeof deadAirPhases)[number]

/** 表示コンポーネントが受け取る状態 (ready と paused は、時間が止まっただけの running として渡す) */
export type DeadAirDisplayPhase = 'running' | 'gameOver'
export const toDeadAirDisplayPhase = (phase: DeadAirPhase): DeadAirDisplayPhase =>
  phase === 'gameOver' ? 'gameOver' : 'running'

/** 残り時間の警告・危険の境目 (秒) */
export const DEAD_AIR_WARNING_SECONDS = 30
export const DEAD_AIR_CRITICAL_SECONDS = 10

/** 残り時間 (秒) を mm:ss にする (切り上げ) */
export const formatDeadAirTime = (seconds: number): string => {
  const total = Math.max(Math.ceil(seconds), 0)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export const isDeadAirWarning = (seconds: number): boolean => seconds <= DEAD_AIR_WARNING_SECONDS && seconds > 0
export const isDeadAirCritical = (seconds: number): boolean => seconds <= DEAD_AIR_CRITICAL_SECONDS && seconds > 0

/** 残り時間の上限 (秒)。console の設定 (initialMinutes 最大 60) と合わせる */
export const DEAD_AIR_MAX_SECONDS = 3600

/**
 * Console が共有ステートへ預ける値 (固定長の項目だけ。共有ステートの上限 64KB に十分収まる)
 * - seq: 送信のたびに +1 する連番。UI は、更新の有無と、ハートビートの途絶を見分ける
 * - remainSeconds: 送信した時点の残り時間。UI は、running のとき、受け取ってからの経過ぶんを手元で引く
 * - speed: 倍速 (remainSeconds の減る速さ)
 * - lives / initialLives: 現在のライフと、初期ライフ (ライフ割合の表示用)
 * - bonusEnabled / bonusFraction: ボーナスの有効 / 0〜1 の貯まり具合
 * - optional: 表示だけするカウンター (null で非表示)
 */
export const DeadAirStateSchema = z.object({
  v: z.literal(DEAD_AIR_STATE_VERSION),
  sessionId: z.string().min(1).max(100),
  seq: z.number().int().min(0),
  phase: z.enum(deadAirPhases),
  remainSeconds: z.number().min(0).max(DEAD_AIR_MAX_SECONDS),
  speed: z.number().min(0).max(10),
  lives: z.number().int().min(0).max(10),
  initialLives: z.number().int().min(1).max(10),
  bonusEnabled: z.boolean(),
  bonusFraction: z.number().min(0).max(1),
  optional: z
    .object({
      label: z.string().max(40),
      value: z.number().min(0).max(1_000_000_000),
    })
    .nullable(),
})
export type DeadAirStateType = z.infer<typeof DeadAirStateSchema>
