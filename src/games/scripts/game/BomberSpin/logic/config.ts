// products/src/games/scripts/game/BomberSpin/logic/config.ts
import type { WinThresholds } from '@/games/shared/winTier'
import type { SymbolKey } from '../params'

export interface SymbolConfig {
  key: SymbolKey
  icon: string // ランキングに渡す、言語によらない絵柄
  party: string // 演出に使う WordParty
  payouts: readonly number[] // 空きスロット数ごとの配当
}

export const SLOT_CONFIG = {
  symbols: [
    { key: 'cherry', icon: '🍒', party: 'BomberSpinCherry', payouts: [0, 0, 1, 2, 10, 40, 200, 1000] },
    { key: 'orange', icon: '🍊', party: 'BomberSpinOrange', payouts: [0, 0, 1, 2, 15, 60, 300, 1500] },
    { key: 'plum', icon: '🍇', party: 'BomberSpinPlum', payouts: [0, 0, 1, 4, 20, 80, 400, 2000] },
    { key: 'melon', icon: '🍉', party: 'BomberSpinMelon', payouts: [0, 0, 2, 6, 30, 120, 600, 3000] },
    { key: 'bell', icon: '🔔', party: 'BomberSpinBell', payouts: [0, 1, 2, 8, 40, 160, 800, 4000] },
    { key: 'hat', icon: '🎩', party: 'BomberSpinHat', payouts: [0, 1, 2, 10, 50, 200, 1000, 5000] },
    { key: 'coin', icon: '🪙', party: 'BomberSpinBAR', payouts: [0, 1, 3, 15, 60, 240, 1200, 6000] },
    { key: 'diamond', icon: '💎', party: 'BomberSpinSeven', payouts: [0, 1, 4, 30, 80, 320, 2000, 8000] },
  ] as readonly SymbolConfig[],
  winThresholds: [
    [10000, 'jackpot'],
    [5000, 'epic'],
    [2500, 'fever'],
    [1000, 'big'],
    [500, 'hit'],
  ] as const satisfies WinThresholds,
  spinWeights: [12, 11, 10, 9, 8, 7, 6, 5],
  symbolWeights: [14, 13, 12, 11, 10, 9, 8, 7],
  wildChance: 1 / 16,
  minPayout: 10,
}
