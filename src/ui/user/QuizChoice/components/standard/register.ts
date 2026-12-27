// products/src/ui/user/QuizChoice/components/standard/register.ts
import type { QuizChoiceComponentOf } from '@product/types/ui'
import { registerQuizChoiceComponents, type QuizChoiceComponentDefinition } from '../../QuizChoiceRegistry'

/**
 * QuizChoice 表示バリエーション(標準セット)
 * どのバリエーションも data(question・choices・highlight)の見せ方を変えるだけ。正解の概念は持たない
 */
const standardComponents = {
  standard: {
    labelKey: 'uiComponents.quizChoice.standard.label',
    loader: () => import('./Standard.vue'),
  },
  card: {
    labelKey: 'uiComponents.quizChoice.card.label',
    loader: () => import('./Card.vue'),
  },
  row: {
    labelKey: 'uiComponents.quizChoice.row.label',
    loader: () => import('./Row.vue'),
  },
  tv: {
    labelKey: 'uiComponents.quizChoice.tv.label',
    loader: () => import('./Tv.vue'),
  },
} satisfies Record<QuizChoiceComponentOf<'standard'>, QuizChoiceComponentDefinition>

export const registerStandardQuizChoiceComponents = (select: ReadonlySet<string>) =>
  registerQuizChoiceComponents({ standard: standardComponents }, select)
