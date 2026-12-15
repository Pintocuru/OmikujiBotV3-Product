// products/src/games/scripts/game/DwarfBomb/logic/config.ts
import type { WinThresholds } from '@/games/shared/winTier'
import type { GoldRewardConfig } from './types'

export const GAME_CONFIG = {
  MAX_WIN: 5000,
  INITIAL_LIFE: 11,
  GREEN_RECOVERY: 12,
  DWARF_COUNT: 3,
  WIN_THRESHOLDS: [
    [5000, 'jackpot'],
    [2000, 'fever'],
    [1000, 'big'],
    [500, 'hit'],
  ] as const satisfies WinThresholds,

  // 報酬の重み。並びは RewardType と同じ
  REWARD_WEIGHTS: [
    7, // UNKO: 1枚
    3, // MEDIUM_GOLD: 10-25枚
    2, // LARGE_GOLD: 50-100枚
    2, // GOLD_MULTIPLIER: 金塊 2-5倍
    1, // DIAMOND_MULTIPLIER: 金塊 10-25倍
    2, // GREEN_CHEST: 他のうさぎの金を統合
    1, // RED_CHEST: 毎ターン金を貯蓄
    1, // DYNAMITE: 他のうさぎの金を毎ターン吸収
  ] as readonly number[],

  // 金額報酬の設定
  GOLD_REWARDS: {
    mediumGold: { amounts: [10, 15, 25], weights: [4, 3, 2] },
    largeGold: { amounts: [50, 100], weights: [2, 1] },
    goldMultiplier: { amounts: [2, 3, 4, 5], weights: [5, 4, 3, 2] },
    diamondMultiplier: { amounts: [10, 25], weights: [5, 2] },
  } as Record<string, GoldRewardConfig>,
} as const
