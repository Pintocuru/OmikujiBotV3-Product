// products/src/games/scripts/game/GoogolClover/logic/config.ts

/** 目標桁数 */
export const GOAL_EXPONENT = 100

/** ハズレ確率(固定) */
export const FAILURE_RATE = 0.05

/** サイコロを振る回数 */
export const SPINS = 5

/** 通貨単位 */
export const CURRENCY_SYMBOL = '☘️'

/** 小数点以下の表示桁数 */
export const DECIMAL_PLACES = 2

/** 資金の正規化(この値以上になったら 1/10 にして桁を繰り上げる) */
export const NORMALIZATION_THRESHOLD = 10

interface RewardEntry {
  weight: number
  min: number // 倍率の最小
  max: number // 倍率の最大
}

/**
 * 成功役テーブル(重みベース)
 * 並びは 2 行ずつ同じ役: 通常(幅あり)と、最大倍率の固定。役は上から順に、
 * チェリー → オレンジ → プラム → スイカ → ベル → バー → ダイヤ → セブン
 */
export const REWARD_TABLE: readonly RewardEntry[] = [
  { weight: 30, min: 10, max: 49 },
  { weight: 30, min: 50, max: 50 },
  { weight: 30, min: 20, max: 199 },
  { weight: 30, min: 200, max: 200 },
  { weight: 20, min: 50, max: 499 },
  { weight: 20, min: 500, max: 500 },
  { weight: 20, min: 100, max: 999 },
  { weight: 20, min: 1000, max: 1000 },
  { weight: 10, min: 500, max: 4999 },
  { weight: 10, min: 5000, max: 5000 },
  { weight: 10, min: 1000, max: 9999 },
  { weight: 10, min: 10000, max: 10000 },
  { weight: 5, min: 2000, max: 19999 },
  { weight: 5, min: 20000, max: 20000 },
  { weight: 5, min: 5000, max: 77777 },
  { weight: 5, min: 77777, max: 77777 },
]
