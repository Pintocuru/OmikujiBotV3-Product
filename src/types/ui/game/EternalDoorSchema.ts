// products/src/types/ui/game/EternalDoorSchema.ts
import { z } from 'zod'

/**
 * 答えの見えるドアダッシュ(EternalDoor)
 * - characterKey: 走らせるキャラクター(空・存在しない・画像なしのときは、代わりの絵を出す)
 * 秒数などのルールは固定で、設定にはしない
 */
export const EternalDoorSchema = z.object({
  characterKey: z.string().default('').catch(''),
})
export type EternalDoorType = z.infer<typeof EternalDoorSchema>
