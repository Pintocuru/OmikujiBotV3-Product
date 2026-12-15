// products/src/games/scripts/game/GoogolClover/logic/game.ts
import { FAILURE_RATE, NORMALIZATION_THRESHOLD, REWARD_TABLE, SPINS } from './config'
import type { TurnResult, UserState } from './types'

/**
 * 2段階抽選: まずハズレ判定、次に成功役を重みベースで抽選
 * 返り値は倍率。ハズレは null
 */
function spinOnce(successCount: number): number | null {
  // 第1段階: ハズレ判定(固定確率)
  if (Math.random() < FAILURE_RATE) return null

  // 第2段階: 成功回数分だけ配列の先頭から除外(段階的に難易度が上がる)。常に1件以上残る
  const available = REWARD_TABLE.slice(Math.min(successCount, REWARD_TABLE.length - 1))
  const totalWeight = available.reduce((sum, r) => sum + r.weight, 0)
  const rand = Math.random() * totalWeight

  let cumulative = 0
  const reward = available.find((r) => (cumulative += r.weight) > rand) ?? available[available.length - 1]
  return reward.min + Math.random() * (reward.max - reward.min)
}

/** 資金の正規化(資金が 10 以上になる間、1/10 にして桁を繰り上げる) */
function normalize(state: UserState): UserState {
  let { funds, exp } = state
  while (funds >= NORMALIZATION_THRESHOLD) {
    funds /= NORMALIZATION_THRESHOLD
    exp++
  }
  return { ...state, funds, exp }
}

/** 1回分を実行する(純粋関数。状態の保存は呼び出し側) */
export function playTurn(state: UserState): TurnResult {
  const multipliers: number[] = []
  let totalMultiplier = 1.0

  for (let i = 0; i < SPINS; i++) {
    const multiplier = spinOnce(state.successCount)

    if (multiplier === null) {
      multipliers.push(0)
      return { kind: 'failure', multipliers, successCount: state.successCount }
    }

    totalMultiplier *= 1 + multiplier
    multipliers.push(Math.round(multiplier))
  }

  return {
    kind: 'success',
    multipliers,
    state: normalize({ ...state, funds: state.funds * totalMultiplier, successCount: state.successCount + 1 }),
  }
}
