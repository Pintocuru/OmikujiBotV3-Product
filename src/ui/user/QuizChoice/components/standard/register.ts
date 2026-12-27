// products/src/ui/user/QuizChoice/components/standard/register.ts
import type { QuizChoiceComponentOf } from '@product/types/ui'
import { registerQuizChoiceComponents, type QuizChoiceComponentDefinition } from '../../QuizChoiceRegistry'

const standardComponents = {
  standard: {
    labelKey: 'uiComponents.quizChoice.standard.label',
    loader: () => import('./Standard.vue'),
  },
  row: {
    labelKey: 'uiComponents.quizChoice.row.label',
    loader: () => import('./Row.vue'),
  },
} satisfies Record<QuizChoiceComponentOf<'standard'>, QuizChoiceComponentDefinition>

export const registerStandardQuizChoiceComponents = (select: ReadonlySet<string>) =>
  registerQuizChoiceComponents({ standard: standardComponents }, select)
