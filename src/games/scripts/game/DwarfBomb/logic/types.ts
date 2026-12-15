// products/src/games/scripts/game/DwarfBomb/logic/types.ts

export interface Dwarf {
  gold: number
  redChest: number
  hasRed: boolean
  hasDynamite: boolean
}

/** ゲームの結果。文言は含めず、言語ごとの文章は message.ts が作る */
export interface GameResult {
  day: number
  payout: number
  dwarfs: Dwarf[]
  items: string // 出来事の絵文字(表示と WordParty 演出の両方に使う)
  specialEffectCount: number
}

// 報酬タイプ。REWARD_ITEMS の並び順と対応する
export enum RewardType {
  UNKO = 0,
  MEDIUM_GOLD = 1,
  LARGE_GOLD = 2,
  GOLD_MULTIPLIER = 3,
  DIAMOND_MULTIPLIER = 4,
  GREEN_CHEST = 5,
  RED_CHEST = 6,
  DYNAMITE = 7,
}

export interface GoldRewardConfig {
  amounts: number[]
  weights: number[]
}
