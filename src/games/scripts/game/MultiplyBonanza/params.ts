// products/src/games/scripts/game/MultiplyBonanza/params.ts
import { z } from 'zod'

/**
 * params
 * mode は保存される識別子(英字)
 */
export const bonanzaModes = ['', 'wind', 'thunder', 'windThunder'] as const
export type BonanzaMode = (typeof bonanzaModes)[number]

// 旧形式(日本語)の値は読み替える
const LEGACY_MODES: Record<string, BonanzaMode> = {
  風神: 'wind',
  雷神: 'thunder',
  風雷神: 'windThunder',
}

export const GameParamsSchema = z.object({
  mode: z
    .preprocess((v) => (typeof v === 'string' ? (LEGACY_MODES[v] ?? v) : v), z.enum(bonanzaModes))
    .default('')
    .catch(''),
})
export type GameParams = z.infer<typeof GameParamsSchema>
