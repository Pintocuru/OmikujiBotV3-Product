// products/src/games/scripts/game/GoogolClover/logic/types.ts

/** ユーザーごとの状態。資金は funds × 10^exp で表す(funds は 10 未満に保つ) */
export interface UserState {
  funds: number
  exp: number
  successCount: number
}

export const INITIAL_STATE: UserState = { funds: 1.0, exp: 0, successCount: 0 }

/**
 * 1回分の結果。文言は含めず、言語ごとの文章は message.ts が作る
 * - failure: 途中でハズレ。状態は消える
 * - success: 全て成功。新しい状態を返す
 */
export type TurnResult =
  | { kind: 'failure'; multipliers: number[]; successCount: number }
  | { kind: 'success'; multipliers: number[]; state: UserState }
