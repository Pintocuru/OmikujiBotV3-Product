// products/src/types/ui/game/EternalDoorSchema.ts
import { z } from 'zod'
import { CharacterReferenceSchema } from '@/types/OmikujiData/assets/CharacterSchema'

/**
 * 答えの見えるドアダッシュ(EternalDoor)
 * - characters: 1 枚目 = 走るキャラクター / 2〜4 枚目 = ドアの画像(上のレーンから順に 1 枚ずつ)
 *   未選択の枠・画像のない枠は、代わりの絵(キャラクター)・ドット絵のドアになる
 * - size: プレイヤーとドアの共通サイズ(内部解像度ベース)
 * 秒数などのルールは固定で、設定にはしない
 */
export const EternalDoorSchema = z.object({
  characters: z.array(CharacterReferenceSchema).max(4).default([]),
  size: z.number().min(16).max(96).default(44).catch(44),
})
export type EternalDoorType = z.infer<typeof EternalDoorSchema>
