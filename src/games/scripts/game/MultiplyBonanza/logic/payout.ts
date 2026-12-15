// products/src/games/scripts/game/MultiplyBonanza/logic/payout.ts
import { GAME_CONFIG, SYMBOLS } from './config'
import type { GameResult } from './types'

type PayoutResult = Omit<GameResult, 'hasBoost'>

const product = (ways: number[]): number => ways.reduce((total, lineCount) => total * lineCount, 1)

/** 配当なしの結果 */
export const emptyResult = (): PayoutResult => ({
  symbolKey: null,
  icons: '',
  attempt: 0,
  party: SYMBOLS[0].party,
  ways: [],
  basePayout: 0,
  payout: 0,
})

/** 指定シンボルのウェイ数(最初の3リールに必須、連続するリール数をカウント) */
function calculateWays(reels: number[][], symbolIdx: number): number[] {
  if (!reels[0]?.[symbolIdx] || !reels[1]?.[symbolIdx] || !reels[2]?.[symbolIdx]) return []

  const ways: number[] = []
  for (let reelIdx = 0; reelIdx < reels.length && reels[reelIdx][symbolIdx]; reelIdx++) {
    ways.push(reels[reelIdx][symbolIdx])
  }
  return ways
}

/** 基本配当(連続リール数で決まる) */
function basePayoutOf(symbolIdx: number, waysLength: number): number {
  const { payouts } = SYMBOLS[symbolIdx]
  return payouts[Math.min(waysLength - GAME_CONFIG.MIN_REELS_FOR_WIN, payouts.length - 1)]
}

/** 全シンボルについて配当を計算し、最高配当の結果を返す */
export function calculateBestResult(reels: number[][], attempt: number): PayoutResult {
  let best = emptyResult()

  SYMBOLS.forEach((symbol, symbolIdx) => {
    const ways = calculateWays(reels, symbolIdx)
    if (ways.length < GAME_CONFIG.MIN_REELS_FOR_WIN) return

    const basePayout = basePayoutOf(symbolIdx, ways.length)
    const payout = Math.min(Math.floor(basePayout * product(ways)), GAME_CONFIG.MAX_WIN)

    if (payout > best.payout) {
      best = {
        symbolKey: symbol.key,
        icons: symbol.icon.repeat(attempt),
        attempt,
        party: symbol.party,
        ways,
        basePayout,
        payout,
      }
    }
  })

  return best
}
