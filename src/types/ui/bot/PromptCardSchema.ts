// products/src/types/ui/bot/PromptCardSchema.ts
import { z } from 'zod'

/**
 * カンペ PromptCard
 * slots の line1 / line2 を2行で大きく表示する発表用UI。
 * 1回目の投稿は line1 だけ、2回目で line2 が加わる時間差発表を想定する
 */
export const promptCardComponentSets = {
  standard: ['standard'],
} as const

export type PromptCardComponentSets = typeof promptCardComponentSets
export type PromptCardComponentSet = keyof PromptCardComponentSets
export type PromptCardComponentOf<S extends PromptCardComponentSet> = PromptCardComponentSets[S][number]
export type PromptCardComponent = PromptCardComponentOf<PromptCardComponentSet>

export const PromptCardSchema = z.object({
  component: z.string().min(1).default('standard').catch('standard'),
  displaySeconds: z.number().min(0).max(60).default(10).catch(10), // 0は無期限
})
export type PromptCardType = z.infer<typeof PromptCardSchema>
