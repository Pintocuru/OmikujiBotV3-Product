// products/src/types/ui/bot/PromptCardSchema.ts
import { z } from 'zod'
import { normalizedObject } from '@/types/core'
import { CharacterColorSchema } from '@/types/OmikujiData/assets/CharacterSchema'
import { enterMotions } from '@/types/OmikujiData/assets/EnterMotionSchema'

/**
 * カンペ PromptCard
 * BOT が書き換える掲示板。slots の line1〜line8 を受け取って表示する。
 * standard / christmasCard は line1〜line3、slotReel は line1 を結果にしてリールを回す。
 * 時間差の表示はシナリオ側で投稿を分けて行う
 */
export const promptCardComponentSets = {
  standard: ['standard'],
  season: ['christmasCard'],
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
