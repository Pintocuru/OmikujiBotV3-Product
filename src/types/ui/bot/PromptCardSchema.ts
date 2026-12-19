// products/src/types/ui/bot/PromptCardSchema.ts
import { z } from 'zod'
import { normalizedObject } from '@/types/core'
import { CharacterColorSchema } from '@/types/OmikujiData/assets/CharacterSchema'
import { enterMotions } from '@/types/OmikujiData/assets/EnterMotionSchema'

/**
 * カンペ PromptCard
 * slots の line1 / line2 を2行で大きく表示する発表用UI。
 * 1回目の投稿は line1 だけ、2回目で line2 が加わる時間差発表を想定する
 */
export const promptCardComponentSets = {
  standard: ['standard'],
  slot: ['slotReel'],
} as const

export type PromptCardComponentSets = typeof promptCardComponentSets
export type PromptCardComponentSet = keyof PromptCardComponentSets
export type PromptCardComponentOf<S extends PromptCardComponentSet> = PromptCardComponentSets[S][number]
export type PromptCardComponent = PromptCardComponentOf<PromptCardComponentSet>

export const PromptCardSchema = z.object({
  component: z.string().min(1).default('standard').catch('standard'),
  color: normalizedObject(CharacterColorSchema, 'ui.PromptCard.color'), // 自前の配色 (name / text / background / accent)
  autoHide: z.boolean().default(true).catch(true), // trueで10秒後に自動で消える、falseで無期限
  motion: z.enum(enterMotions).default('bounce').catch('bounce'), // 登場アニメーションの種類
})
export type PromptCardType = z.infer<typeof PromptCardSchema>
