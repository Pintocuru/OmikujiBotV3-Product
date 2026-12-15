// products/src/games/scripts/game/GoogolClover/logic/format.ts
import { DECIMAL_PLACES } from './config'

/**
 * スコア表示用のフォーマット(言語によらない)
 * 10^10 未満は通常表示、それ以上は指数表記(仮数部10桁)。例: 1.234567890e+11
 */
export function formatScoreText(funds: number, exp: number): string {
  if (exp < 10) return String(Math.floor(funds * Math.pow(10, exp)))
  return `${funds.toFixed(9)}e+${exp}`
}

/**
 * スコア値の計算(exp * 10 + funds)
 * 例: 1.23 × 10^56 → 561.23
 */
export function calculateScoreValue(funds: number, exp: number): number {
  return exp * 10 + funds
}

/** メッセージ用の資金の表示を、仮数部と桁に分けて返す。桁が小さいうちは仮数部だけ */
export function splitFunds(funds: number, exp: number): { base: string; exp: number | null } {
  if (exp <= 6) return { base: funds.toFixed(0), exp: null }
  return { base: funds.toFixed(DECIMAL_PLACES), exp }
}
