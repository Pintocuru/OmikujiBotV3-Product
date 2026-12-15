// products/src/games/scripts/game/BomberSpin/game.ts
import { DEFAULT_GAME_LOCALE, GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { msg } from './messages'
import { SymbolKey, SymbolParam } from './params'

// ゲーム結果のインターフェース定義
interface GameResult {
  symbol: string
  party: string
  payout: number
  message: string
}

// 設定データの統合
const SLOT_CONFIG = {
  symbols: [
    { key: 'cherry' as SymbolKey, party: 'BomberSpinCherry', payouts: [0, 0, 1, 2, 10, 40, 200, 1000] },
    { key: 'orange' as SymbolKey, party: 'BomberSpinOrange', payouts: [0, 0, 1, 2, 15, 60, 300, 1500] },
    { key: 'plum' as SymbolKey, party: 'BomberSpinPlum', payouts: [0, 0, 1, 4, 20, 80, 400, 2000] },
    { key: 'melon' as SymbolKey, party: 'BomberSpinMelon', payouts: [0, 0, 2, 6, 30, 120, 600, 3000] },
    { key: 'bell' as SymbolKey, party: 'BomberSpinBell', payouts: [0, 1, 2, 8, 40, 160, 800, 4000] },
    { key: 'hat' as SymbolKey, party: 'BomberSpinHat', payouts: [0, 1, 2, 10, 50, 200, 1000, 5000] },
    { key: 'coin' as SymbolKey, party: 'BomberSpinBAR', payouts: [0, 1, 3, 15, 60, 240, 1200, 6000] },
    { key: 'diamond' as SymbolKey, party: 'BomberSpinSeven', payouts: [0, 1, 4, 30, 80, 320, 2000, 8000] },
  ],
  winMessages: [
    [10000, '👑JACKPOT👑'],
    [5000, '💎EPIC WIN💎'],
    [2500, '♕FEVER♕'],
    [1000, 'win.big'],
    [500, 'win.hit'],
  ] as [number, string][],
  spinWeights: [12, 11, 10, 9, 8, 7, 6, 5],
  symbolWeights: [14, 13, 12, 11, 10, 9, 8, 7],
  wildChance: 1 / 16,
  minPayout: 10,
}

function weightedSelect(weights: number[]): number {
  const total = weights.reduce((sum, w) => sum + w, 0)
  let random = Math.random() * total
  return weights.findIndex((w) => (random -= w) <= 0)
}

function randomSpins(): number {
  const base = weightedSelect(SLOT_CONFIG.spinWeights) + 1
  return Math.max(2, Math.min(7, base - Math.floor(Math.random() * 4)))
}

function randomSymbol(symbol: SymbolParam) {
  const matchedIndex = symbol ? SLOT_CONFIG.symbols.findIndex((s) => s.key === symbol) : -1
  const index = matchedIndex >= 0 ? matchedIndex : weightedSelect(SLOT_CONFIG.symbolWeights)
  return SLOT_CONFIG.symbols[index]
}

function countWilds(filledSlots: number): number {
  return Array(filledSlots)
    .fill(0)
    .reduce((wilds) => wilds + (Math.random() < SLOT_CONFIG.wildChance ? 1 : 0), 0)
}

function calculatePayout(payouts: number[], slots: number): number {
  const wilds = countWilds(7 - slots)
  const baseIndex = Math.min(7, 7 - slots + wilds)
  const payout = payouts[baseIndex]
  return payout < SLOT_CONFIG.minPayout ? payout + 1 : payout
}

function getHitRate(symbolData: any, remainingSpins: number): number {
  const symbolIndex = SLOT_CONFIG.symbols.indexOf(symbolData)
  return (20 - symbolIndex * 2 + 20 / remainingSpins) / 100
}

function countHits(slots: number, hitRate: number): number {
  return Array(slots)
    .fill(0)
    .reduce((hits) => hits + (Math.random() < hitRate ? 1 : 0), 0)
}

function resolveWinMessage(locale: GameLocaleType, total: number): string {
  const entry = SLOT_CONFIG.winMessages.find(([threshold]) => total >= threshold)
  if (!entry) return ''
  const key = entry[1]
  if (key === 'win.big' || key === 'win.hit') {
    return msg(locale, key)
  }
  return key
}

function createMessage(
  locale: GameLocaleType,
  user: string,
  symbolName: string,
  payouts: number[],
  total: number
): string {
  const payoutText = payouts.map((p, i) => (i === payouts.length - 1 ? `${p}!` : `${p}/`)).join('')
  const winMessage = resolveWinMessage(locale, total)
  return msg(locale, 'result', { user, symbol: symbolName, payoutText, winMessage, total })
}

export function playGame(
  user: string,
  symbol: SymbolParam = '',
  spin: number | null = null,
  locale: GameLocaleType = DEFAULT_GAME_LOCALE
): GameResult {
  // 基本パラメータの決定
  const spins = spin ? spin - 1 : randomSpins()
  const symbolData = randomSymbol(symbol)
  let slots = 7 - Math.floor(Math.random() * 3) // 5-7個の空きスロット

  // 初回スピンの結果
  let totalPayout = calculatePayout(symbolData.payouts, slots)
  const payoutHistory = [totalPayout]

  // 追加スピンの処理
  for (let i = spins; i > 0; i--) {
    const hitRate = getHitRate(symbolData, i)
    const hits = countHits(slots, hitRate)
    slots -= hits

    const payout = calculatePayout(symbolData.payouts, slots)
    payoutHistory.push(payout)
    totalPayout += payout
  }

  const symbolName = msg(locale, `symbol.${symbolData.key}`)

  return {
    symbol: symbolName,
    party: symbolData.party,
    payout: totalPayout,
    message: createMessage(locale, user, symbolName, payoutHistory, totalPayout),
  }
}
