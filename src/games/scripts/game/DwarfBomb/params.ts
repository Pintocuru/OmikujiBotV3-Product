// products/src/games/scripts/game/DwarfBomb/params.ts
import { z } from 'zod'

/**
 * params
 * mode は保存される識別子(英字)
 */
export const dwarfModes = ['', 'pickaxe', 'tnt', 'pickaxeTnt'] as const
export type DwarfMode = (typeof dwarfModes)[number]

// 旧形式(日本語)の値は読み替える
const LEGACY_MODES: Record<string, DwarfMode> = {
  ツルハシ: 'pickaxe',
  TNT: 'tnt',
  ツルハシTNT: 'pickaxeTnt',
}

export const GameParamsSchema = z.object({
  mode: z
    .preprocess((v) => (typeof v === 'string' ? (LEGACY_MODES[v] ?? v) : v), z.enum(dwarfModes))
    .default('')
    .catch(''),
})
export type GameParams = z.infer<typeof GameParamsSchema>
