// products/src/games/scripts/game/DwarfBomb/params.ts
import { z } from 'zod'

/**
 * params
 * mode は保存される識別子(英字)。最初のドワーフが持つアイテム: pickaxe=ツルハシ / tnt=TNT / both=両方。表示名はエディターの文言に置く
 */
export const dwarfModes = ['', 'pickaxe', 'tnt', 'both'] as const
export type DwarfMode = (typeof dwarfModes)[number]

export const GameParamsSchema = z.object({
  mode: z.enum(dwarfModes).default('').catch(''),
})
export type GameParams = z.infer<typeof GameParamsSchema>
