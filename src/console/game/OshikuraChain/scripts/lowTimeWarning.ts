// products/src/console/game/OshikuraChain/scripts/lowTimeWarning.ts
// 残り時間の警告の判定 (状態を持たない純粋関数)。表示・音・外枠の切り替えは呼び出し側が行う
import { LOW_TIME_RELEASE_SECONDS, LOW_TIME_WARNING_SECONDS } from './oshikuraChainConstants'

/**
 * 残り時間が LOW_TIME_WARNING_SECONDS 以下で警告を始め、
 * LOW_TIME_RELEASE_SECONDS を超えたら止める (境目でばたつかないよう差を持たせる)
 */
export const lowTimeWarningOf = (timeLeft: number, wasWarning: boolean): boolean =>
  wasWarning ? timeLeft <= LOW_TIME_RELEASE_SECONDS : timeLeft <= LOW_TIME_WARNING_SECONDS
