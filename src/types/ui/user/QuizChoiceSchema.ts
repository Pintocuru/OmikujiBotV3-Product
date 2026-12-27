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
  standard: ['standard', 'card', 'row', 'tv'],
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
})
export type QuizChoiceType = z.infer<typeof QuizChoiceSchema>

/** color 未設定のときにエディターで表示する初期値(従来の QuizChoiceBoard の配色) */
export const QUIZ_CHOICE_DEFAULT_COLOR: CharacterColorType = {
  name: '#ffffff',
  text: '#ffffff',
  background: '#14214a',
  accent: '#ffd23f',
}
