// products/src/games/scripts/game/BomberSpin/params.ts
import { z } from 'zod'

/**
 * params
 * symbol は保存される識別子(英字)。表示名は言語ごとに messages.ts で引く
 */
export const symbolKeys = [
  'cherry',
  'orange',
  'plum',
  'melon',
  'bell',
  'hat',
  'coin',
  'diamond',
] as const
export type SymbolKey = (typeof symbolKeys)[number]

export const symbol = ['', ...symbolKeys] as const
export type SymbolParam = (typeof symbol)[number]

// 旧形式(日本語)の値は読み替える
const LEGACY_SYMBOLS: Record<string, SymbolKey> = {
  チェリー: 'cherry',
  オレンジ: 'orange',
  ぶどう: 'plum',
  スイカ: 'melon',
  ベル: 'bell',
  ハット: 'hat',
  コイン: 'coin',
  ダイヤモンド: 'diamond',
}

export const GameParamsSchema = z.object({
  symbol: z
    .preprocess((v) => (typeof v === 'string' ? (LEGACY_SYMBOLS[v] ?? v) : v), z.enum(symbol))
    .default('')
    .catch(''),
  spin: z.number().min(3).max(8).nullable().default(null).catch(null),
})
export type GameParams = z.infer<typeof GameParamsSchema>
