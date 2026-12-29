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
  /** 選択肢ごとの回答人数。回答できるランクの人だけ */
  counts: z.array(z.number().int().min(0)).max(4).optional(),
  /** counts を送った時刻(ミリ秒)。古い人数を表示しないために使う */
  sentAt: z.number().optional(),
})
export type QuizChoiceStateType = z.infer<typeof QuizChoiceStateSchema>
