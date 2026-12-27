// products/src/ui/user/QuizChoice/components/motif/register.ts
import type { QuizChoiceComponentOf } from '@product/types/ui'
import { registerQuizChoiceComponents, type QuizChoiceComponentDefinition } from '../../QuizChoiceRegistry'

const motifComponents = {
  rpg: {
    labelKey: 'uiComponents.quizChoice.rpg.label',
    loader: () => import('./Rpg.vue'),
  },
  blackboard: {
    labelKey: 'uiComponents.quizChoice.blackboard.label',
    loader: () => import('./Blackboard.vue'),
  },
  dpad: {
    labelKey: 'uiComponents.quizChoice.dpad.label',
    loader: () => import('./Dpad.vue'),
  },
  flip: {
    labelKey: 'uiComponents.quizChoice.flip.label',
    loader: () => import('./Flip.vue'),
  },
} satisfies Record<QuizChoiceComponentOf<'motif'>, QuizChoiceComponentDefinition>

export const registerMotifQuizChoiceComponents = (select: ReadonlySet<string>) =>
  registerQuizChoiceComponents({ motif: motifComponents }, select)
