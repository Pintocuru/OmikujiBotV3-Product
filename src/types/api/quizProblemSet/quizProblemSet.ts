// products/src/types/api/quizProblemSet/quizProblemSet.ts
// ContestRank の問題セット(クライアント側で共有する型と検証)
import { z } from 'zod'

export const QUIZ_CHOICE_MAX = 4
export const QUIZ_SET_NAME_MAX_LENGTH = 100
export const QUIZ_QUESTION_MAX_LENGTH = 500
export const QUIZ_CHOICE_MAX_LENGTH = 200
export const QUIZ_PROBLEM_MAX = 200
export const QUIZ_NOTE_MAX_LENGTH = 500

/** ID */
export const QuizIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)

export const QuizProblemSchema = z.object({
  id: QuizIdSchema,
  question: z.string().trim().min(1).max(QUIZ_QUESTION_MAX_LENGTH),
  choices: z.array(z.string().max(QUIZ_CHOICE_MAX_LENGTH)).max(QUIZ_CHOICE_MAX),
  /** 備考(正解や進行メモ)。console だけに表示し、公開データには含めない */
  note: z.string().max(QUIZ_NOTE_MAX_LENGTH).optional(),
})
export type QuizProblem = z.infer<typeof QuizProblemSchema>

export const QuizProblemSetSchema = z.object({
  id: QuizIdSchema,
  name: z.string().trim().min(1).max(QUIZ_SET_NAME_MAX_LENGTH),
  problems: z.array(QuizProblemSchema).max(QUIZ_PROBLEM_MAX),
})
export type QuizProblemSet = z.infer<typeof QuizProblemSetSchema>
