// products/src/games/scripts/game/MultiplyBonanza/params.ts
import { z } from 'zod'

/**
 * params
 * mode は保存される識別子(英字)。wind=試行回数が増える / thunder=ブースト付きで試行回数が増える / both=さらに増える。表示名はエディターの文言に置く
 */
export const bonanzaModes = ['', 'wind', 'thunder', 'both'] as const
export type BonanzaMode = (typeof bonanzaModes)[number]

export const GameParamsSchema = z.object({
  mode: z.enum(bonanzaModes).default('').catch(''),
})
export type GameParams = z.infer<typeof GameParamsSchema>
