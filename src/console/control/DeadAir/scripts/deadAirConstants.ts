// products/src/console/control/DeadAir/scripts/deadAirConstants.ts

/** 設定を保存するキー (サーバーの game-configs/deadAir.json)。画面のキーと同じ */
export const CONFIG_GAME_KEY = 'deadAir'

/**
 * 自動ルールと、表示だけのカウンターに選べるカウンター (サーバーが供給できるもの)
 * - viewer / upVote / follower: ServiceMetaWatcher (わんコメのメタ)
 * - reaction: GetReactions (届いた増分を、console が足し込む)
 */
export const DEAD_AIR_COUNTER_KEYS = ['viewer', 'upVote', 'follower', 'reaction'] as const
export type DeadAirCounterKey = (typeof DEAD_AIR_COUNTER_KEYS)[number]

/** 進行の刻み (ミリ秒)。経過時間は実時間で測るので、間引かれても、ずれない */
export const TICK_INTERVAL_MS = 250

/** 共有ステートへ、変化がなくても送る間隔 (ミリ秒)。UI は、これが途絶えると補間を止める */
export const HEARTBEAT_INTERVAL_MS = 5000

/** 変化のあと、まとめて送るまでの待ち (ミリ秒) */
export const SAVE_DEBOUNCE_MS = 200

/** 選べる倍速 */
export const DEAD_AIR_SPEEDS = [1, 2, 3] as const

/** 設定の範囲 */
export const MINUTES_MIN = 1
export const MINUTES_MAX = 60
export const LIVES_MIN = 3
export const LIVES_MAX = 10
export const RULE_VALUE_MIN = 1
export const RULE_VALUE_MAX = 10
export const RULES_MAX = 10

/** 手動操作の量 */
export const MANUAL_TIME_STEP_SECONDS = 60
export const MIN_REMAIN_SECONDS = 1

/** OBS の表示に出すカウンターの名前 (共有ステートの optional.label。generator には i18n がないので、固定の日本語) */
export const DEAD_AIR_COUNTER_LABELS: Record<DeadAirCounterKey, string> = {
  viewer: '視聴者',
  upVote: '高評価',
  follower: 'フォロワー',
  reaction: 'リアクション',
}
