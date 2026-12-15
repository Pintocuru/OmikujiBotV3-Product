// products/src/types/ui/game/EternalDoorSchema.ts
import { z } from 'zod'

/**
 * 答えの見えるドアダッシュ(EternalDoor)
 * - characterKey: 走らせるキャラクター(空・存在しない・画像なしのときは、代わりの絵を出す)
 * - doorKey: ドアの画像(空のときはドット絵のドア)
 * - size: プレイヤーとドアの共通サイズ(内部解像度ベース)
 * 秒数などのルールは固定で、設定にはしない
 */
export const EternalDoorSchema = z.object({
  characterKey: z.string().default('').catch(''),
  doorKey: z.string().default('').catch(''),
  size: z.number().min(16).max(96).default(44).catch(44),
})
export type EternalDoorType = z.infer<typeof EternalDoorSchema>
