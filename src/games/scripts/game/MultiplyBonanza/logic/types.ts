// products/src/games/scripts/game/MultiplyBonanza/logic/types.ts
import type { SymbolKey } from './config'

/** ゲームの結果。文言は含めず、言語ごとの文章は message.ts が作る */
export interface GameResult {
  symbolKey: SymbolKey | null // 配当なしのときは null
  icons: string // 絵柄の絵文字(試行回数分だけ繰り返す)。言語によらない
  attempt: number
  party: string
  ways: number[]
  basePayout: number
  payout: number
  hasBoost: boolean
}
