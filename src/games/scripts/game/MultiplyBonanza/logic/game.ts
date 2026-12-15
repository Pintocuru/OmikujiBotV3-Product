// products/src/games/scripts/game/MultiplyBonanza/logic/game.ts
import type { BonanzaMode } from '../params'
import { GAME_CONFIG, TOTAL_WEIGHT } from './config'
import { calculateBestResult, emptyResult } from './payout'
import { generateReels } from './reels'
import type { GameResult } from './types'

// モードごとの、最初の試行回数と、必ずブーストを付けるか
const MODE_SETTINGS: Record<BonanzaMode, { attempt: number; luckyBoost: boolean }> = {
  '': { attempt: 1, luckyBoost: false },
  wind: { attempt: 2, luckyBoost: false },
  thunder: { attempt: 2, luckyBoost: true },
  both: { attempt: 3, luckyBoost: false },
}

/** ブースト値を計算する(確率でボーナスを付与) */
function calculateBoost(luckyBoost: boolean): number {
  if (luckyBoost || Math.random() < GAME_CONFIG.BOOST_PROBABILITY) {
    return Math.floor((Math.random() * TOTAL_WEIGHT * 2) / 3)
  }
  return 0
}

/**
 * ゲームを実行する
 * 最大試行回数まで繰り返し、配当が出た時点で結果を返す
 */
export function playGame(mode: BonanzaMode = ''): GameResult {
  const { attempt: firstAttempt, luckyBoost } = MODE_SETTINGS[mode]

  for (let attempt = firstAttempt; attempt <= GAME_CONFIG.MAX_ATTEMPTS; attempt++) {
    const boost = calculateBoost(luckyBoost)
    const result = calculateBestResult(generateReels(attempt, boost), attempt)

    if (result.payout > 0) return { ...result, hasBoost: boost > 0 }
  }

  return { ...emptyResult(), hasBoost: false }
}
