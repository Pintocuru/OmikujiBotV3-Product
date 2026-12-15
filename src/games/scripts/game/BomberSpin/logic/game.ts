// products/src/games/scripts/game/BomberSpin/logic/game.ts
import type { SymbolParam } from '../params'
import { SLOT_CONFIG, type SymbolConfig } from './config'

/** ゲームの結果。文言は含めず、言語ごとの文章は message.ts が作る */
export interface GameResult {
  symbol: SymbolConfig
  payouts: number[] // スピンごとの配当
  total: number
}

function weightedSelect(weights: readonly number[]): number {
  const total = weights.reduce((sum, w) => sum + w, 0)
  let random = Math.random() * total
  return weights.findIndex((w) => (random -= w) <= 0)
}

function randomSpins(): number {
  const base = weightedSelect(SLOT_CONFIG.spinWeights) + 1
  return Math.max(2, Math.min(7, base - Math.floor(Math.random() * 4)))
}

function chooseSymbol(symbol: SymbolParam): SymbolConfig {
  const matched = symbol ? SLOT_CONFIG.symbols.find((s) => s.key === symbol) : undefined
  return matched ?? SLOT_CONFIG.symbols[weightedSelect(SLOT_CONFIG.symbolWeights)]
}

function countByChance(count: number, chance: number): number {
  let hits = 0
  for (let i = 0; i < count; i++) if (Math.random() < chance) hits++
  return hits
}

function calculatePayout(payouts: readonly number[], slots: number): number {
  const wilds = countByChance(7 - slots, SLOT_CONFIG.wildChance)
  const payout = payouts[Math.min(7, 7 - slots + wilds)]
  return payout < SLOT_CONFIG.minPayout ? payout + 1 : payout
}

function hitRate(symbol: SymbolConfig, remainingSpins: number): number {
  const symbolIndex = SLOT_CONFIG.symbols.indexOf(symbol)
  return (20 - symbolIndex * 2 + 20 / remainingSpins) / 100
}

export function playGame(symbolParam: SymbolParam = '', spin: number | null = null): GameResult {
  const spins = spin ? spin - 1 : randomSpins()
  const symbol = chooseSymbol(symbolParam)
  let slots = 7 - Math.floor(Math.random() * 3) // 5-7個の空きスロット

  // 初回スピン + 追加スピン
  const payouts = [calculatePayout(symbol.payouts, slots)]
  for (let remaining = spins; remaining > 0; remaining--) {
    slots -= countByChance(slots, hitRate(symbol, remaining))
    payouts.push(calculatePayout(symbol.payouts, slots))
  }

  return { symbol, payouts, total: payouts.reduce((sum, p) => sum + p, 0) }
}
