// products/src/ui/user/CampFesta/scripts/ratingTiers.ts
// 格付けチェックの階級。グループ数に応じて「豪華 → ボロボロ」へ割り当てる
export const RATING_TIERS = ['luxury', 'fine', 'shabby', 'ruined'] as const
export type RatingTier = (typeof RATING_TIERS)[number]

// 1つ目は常に豪華、2つ以上なら最後は常にボロボロ
const TIER_INDEXES: Record<number, number[]> = {
  1: [0],
  2: [0, 3],
  3: [0, 1, 3],
  4: [0, 1, 2, 3],
}

export const getRatingTier = (index: number, groupCount: number): RatingTier => {
  const indexes = TIER_INDEXES[Math.min(Math.max(groupCount, 1), 4)]
  return RATING_TIERS[indexes[Math.min(index, indexes.length - 1)]]
}
