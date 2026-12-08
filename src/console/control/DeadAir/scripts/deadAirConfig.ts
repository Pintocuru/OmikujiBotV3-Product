// products/src/console/control/DeadAir/scripts/deadAirConfig.ts
// DeadAir のルール設定 (サーバーに保存する)。読み込み・保存の扱いは OshikuraChain の設定に準拠
import { z } from 'zod'
import {
  DEAD_AIR_COUNTER_KEYS,
  LIVES_MAX,
  LIVES_MIN,
  MINUTES_MAX,
  MINUTES_MIN,
  RULES_MAX,
  RULE_VALUE_MAX,
  RULE_VALUE_MIN,
  type DeadAirCounterKey,
} from './deadAirConstants'

export const DEAD_AIR_EFFECTS = ['timer', 'life'] as const
export type DeadAirEffect = (typeof DEAD_AIR_EFFECTS)[number]

/**
 * 自動ルール: カウンターが、開始時点から threshold 増えるたびに、effect を value ぶん適用する
 * - timer: 残り時間を value 分延ばす / life: ライフを value 個増やす
 */
export const DeadAirRuleSchema = z.object({
  counterKey: z.enum(DEAD_AIR_COUNTER_KEYS),
  effect: z.enum(DEAD_AIR_EFFECTS).default('timer'),
  value: z.number().int().min(RULE_VALUE_MIN).max(RULE_VALUE_MAX).default(1),
  threshold: z.number().int().min(1).default(1),
})
export type DeadAirRule = z.infer<typeof DeadAirRuleSchema>

export type DeadAirConfig = {
  /** 残り時間の初期値 (分) */
  initialMinutes: number
  /** ライフの初期値 */
  initialLives: number
  /** 時間が上限を超えたぶんをボーナスとして貯め、満タンでライフ +1 */
  bonusEnabled: boolean
  rules: DeadAirRule[]
  /** 表示だけするカウンター (null で非表示) */
  optionalCounterKey: DeadAirCounterKey | null
}

export const createDefaultConfig = (): DeadAirConfig => ({
  initialMinutes: 5,
  initialLives: 3,
  bonusEnabled: false,
  rules: [],
  optionalCounterKey: null,
})

const clampInt = (value: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(Math.max(Math.round(n), min), max)
}

const isCounterKey = (value: unknown): value is DeadAirCounterKey =>
  (DEAD_AIR_COUNTER_KEYS as readonly unknown[]).includes(value)

const isEffect = (value: unknown): value is DeadAirEffect => (DEAD_AIR_EFFECTS as readonly unknown[]).includes(value)

/** 画面の入力 (またはサーバーの値) を、安全な範囲に収める。知らない counterKey のルールは捨てる */
export const sanitizeConfig = (draft: Partial<Record<keyof DeadAirConfig, unknown>>): DeadAirConfig => {
  const defaults = createDefaultConfig()
  const rawRules = Array.isArray(draft.rules) ? draft.rules : []
  const rules: DeadAirRule[] = []
  for (const raw of rawRules) {
    if (typeof raw !== 'object' || raw === null) continue
    const { counterKey, effect, value, threshold } = raw as Record<string, unknown>
    // 知らないキー・効果のルールは捨てる。数値は範囲に収める
    if (!isCounterKey(counterKey) || !isEffect(effect)) continue
    rules.push({
      counterKey,
      effect,
      value: clampInt(value, RULE_VALUE_MIN, RULE_VALUE_MAX, 1),
      threshold: clampInt(threshold, 1, Number.MAX_SAFE_INTEGER, 1),
    })
  }
  return {
    initialMinutes: clampInt(draft.initialMinutes, MINUTES_MIN, MINUTES_MAX, defaults.initialMinutes),
    initialLives: clampInt(draft.initialLives, LIVES_MIN, LIVES_MAX, defaults.initialLives),
    bonusEnabled: typeof draft.bonusEnabled === 'boolean' ? draft.bonusEnabled : defaults.bonusEnabled,
    rules: rules.slice(0, RULES_MAX),
    optionalCounterKey: isCounterKey(draft.optionalCounterKey) ? draft.optionalCounterKey : null,
  }
}

/**
 * サーバーから読んだ値を設定にする。知らない counterKey のルールを捨てたときは、warning を返す
 * (旧データの変数カウンターのルールなど)
 */
export const parseConfig = (raw: unknown): { config: DeadAirConfig; warning: 'droppedRules' | null } => {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { config: createDefaultConfig(), warning: null }
  }
  const record = raw as Record<string, unknown>
  const config = sanitizeConfig(record)
  const rawCount = Array.isArray(record.rules) ? record.rules.length : 0
  return { config, warning: rawCount > config.rules.length ? 'droppedRules' : null }
}
