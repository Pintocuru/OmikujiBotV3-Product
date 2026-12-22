// products/src/types/ui/game/QuizChoiceState.ts
// Console → QuizChoice の共有ステート(live-state)
import { z } from 'zod'

export const QUIZ_CHOICE_STATE_KEY = 'quizChoice'

/** data の question が空なら非公開 */
export const QuizChoiceStateSchema = z.object({
  v: z.literal(1),
  data: z.object({
    question: z.string(),
    choices: z.array(z.string()).max(4),
    highlight: z.number().int().min(1).max(4).nullable(),
  }),
})
export type QuizChoiceStateType = z.infer<typeof QuizChoiceStateSchema>
