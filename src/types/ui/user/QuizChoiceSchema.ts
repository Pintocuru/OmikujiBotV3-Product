// products/src/types/ui/user/QuizChoiceSchema.ts
import { z } from 'zod'
import { normalizedObject } from '@/types/core'
import { CharacterColorSchema } from '@/types/OmikujiData/assets/CharacterSchema'
import type { CharacterColorType } from '@/types/OmikujiData'

/**
 * クイズ(問題と選択肢) QuizChoice
 * Console(ContestRank) から届いた問題文・選択肢を表示する。正解の概念は持たない
 */

// QuizChoice のコンポーネントセット(表示バリエーション)
export const quizChoiceComponentSets = {
  standard: ['standard', 'row'],
  motif: ['rpg', 'blackboard', 'dpad', 'flip'],
} as const

export type QuizChoiceComponentSets = typeof quizChoiceComponentSets
export type QuizChoiceComponentSet = keyof QuizChoiceComponentSets
export type QuizChoiceComponentOf<S extends QuizChoiceComponentSet> = QuizChoiceComponentSets[S][number]
export type QuizChoiceComponent = QuizChoiceComponentOf<QuizChoiceComponentSet>

/**
 * - component: 表示バリエーション(保存データは文字列。未同梱の ID も保持する)
 * - color: 配色 (name=問題文 / text=選択肢 / background=背景 / accent=強調)。
 *   未設定なら undefined になり、各コンポーネントが従来の配色で表示する
 */
export const QuizChoiceSchema = z.object({
  component: z.string().min(1).default('standard').catch('standard'),
  color: normalizedObject(CharacterColorSchema, 'ui.QuizChoice.color').optional(),
  showAnswerCount: z.boolean().default(true).catch(true),
})
export type QuizChoiceType = z.infer<typeof QuizChoiceSchema>

/** color 未設定のときの配色。表示もエディターの初期値もここから作る */
export const QUIZ_CHOICE_DEFAULT_COLOR: CharacterColorType = {
  name: '#ffffff',
  text: '#ffffff',
  background: '#14214a',
  accent: '#ffd23f',
}

// 固有の見た目を持つバリエーションの既定配色
const VARIANT_COLORS: Partial<Record<string, CharacterColorType>> = {
  rpg: { name: '#ffffff', text: '#ffffff', background: '#000000', accent: '#ffd23f' },
  blackboard: { name: '#f4f4ee', text: '#f4f4ee', background: '#24503c', accent: '#ffd23f' },
  dpad: { name: '#ffffff', text: '#ffffff', background: '#2b2b38', accent: '#ffd23f' },
  flip: { name: '#222222', text: '#222222', background: '#ffffff', accent: '#ffd23f' },
}

export const getQuizChoiceDefaultColor = (component: string): CharacterColorType =>
  VARIANT_COLORS[component] ?? QUIZ_CHOICE_DEFAULT_COLOR
