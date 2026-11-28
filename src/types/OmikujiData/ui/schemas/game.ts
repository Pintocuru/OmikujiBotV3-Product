// products/src/types/OmikujiData/ui/schemas/game.ts
import { DeadAirSchema, LiverBingoSchema } from '@product/types/ui/game'
import { GameRankingSchema } from '@/types/ui/game'

/** game カテゴリの UI スキーマ */
export const gameUiSchemas = {
  deadAir: DeadAirSchema,
  gameRanking: GameRankingSchema,
  liverBingo: LiverBingoSchema,
} as const
