// products/src/games/scripts/game/MultiplyBonanza/logic/config.ts
import type { WinThresholds } from '@/games/shared/winTier'

export const GAME_CONFIG = {
  MAX_WIN: 10000,
  MAX_ATTEMPTS: 7, // ゲーム試行回数
  BOOST_PROBABILITY: 0.2, // ブースト発生確率
  MIN_REELS_FOR_WIN: 3, // 勝利に必要な最小リール数
  REEL_COUNT: 5, // リール数

  // リール生成設定
  BASE_SYMBOLS_PER_REEL: 7, // 基本シンボル数
  ATTEMPT_MULTIPLIER_SYMBOLS: 1, // 試行回数ごとの増加量
  MAX_MULTIPLIER_FACTOR: 2.2, // 倍率の最大係数
  MIN_MULTIPLIER: 1, // 最小倍率
} as const

/** シンボルの識別子。表示名は messages.ts の symbol.<key> */
export const symbolKeys = ['rain', 'moon', 'bamboo', 'wave', 'sakura', 'star'] as const
export type SymbolKey = (typeof symbolKeys)[number]

export interface SymbolConfig {
  key: SymbolKey
  weight: number
  payouts: readonly number[] // 連続リール数ごとの基本配当
  icon: string
  party: string // 演出に使う WordParty
}

// 弱い順。並びは配当テーブルの意味を持つ
export const SYMBOLS: readonly SymbolConfig[] = [
  { key: 'rain', weight: 27, payouts: [0.1, 0.1, 0.1], icon: '⛈️', party: 'MultiplyBonanzaZugara10' },
  { key: 'moon', weight: 21, payouts: [0.2, 0.3, 0.4], icon: '🌙', party: 'MultiplyBonanzaZugaraJ' },
  { key: 'bamboo', weight: 17, payouts: [0.3, 0.5, 0.8], icon: '🎍', party: 'MultiplyBonanzaZugaraQ' },
  { key: 'wave', weight: 15, payouts: [0.5, 1.0, 1.5], icon: '🌊', party: 'MultiplyBonanzaZugaraK' },
  { key: 'sakura', weight: 12, payouts: [0.8, 2.4, 4.0], icon: '🌸', party: 'MultiplyBonanzaZugaraACE' },
  { key: 'star', weight: 9, payouts: [2.0, 5.0, 10.0], icon: '🌟', party: 'MultiplyBonanzaZugaraSSR' },
]

export const TOTAL_WEIGHT = SYMBOLS.reduce((sum, symbol) => sum + symbol.weight, 0)

// 配当が MAX_WIN で頭打ちになるため、その上の JACKPOT は出ない
export const WIN_THRESHOLDS = [
  [GAME_CONFIG.MAX_WIN, 'max'],
  [5000, 'epic'],
  [2500, 'fever'],
  [1000, 'big'],
  [500, 'hit'],
] as const satisfies WinThresholds
