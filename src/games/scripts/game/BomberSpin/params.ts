// products/src/games/scripts/game/BomberSpin/params.ts
import { z } from 'zod'

/**
 * params
 * symbol は保存される識別子(英字)。表示名は言語ごとに messages.ts で引く
 */
export const symbolKeys = ['cherry', 'orange', 'plum', 'melon', 'bell', 'hat', 'coin', 'diamond'] as const
export type SymbolKey = (typeof symbolKeys)[number]

export const symbol = ['', ...symbolKeys] as const
export type SymbolParam = (typeof symbol)[number]

export const GameParamsSchema = z.object({
  symbol: z.enum(symbol).default('').catch(''),
  spin: z.number().min(3).max(8).nullable().default(null).catch(null),
})
export type GameParams = z.infer<typeof GameParamsSchema>
