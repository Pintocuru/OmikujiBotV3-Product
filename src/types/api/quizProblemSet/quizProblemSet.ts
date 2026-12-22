// products/src/types/api/quizProblemSet/quizProblemSet.ts
// ContestRank の問題セット(クライアントとサーバーで共有する型と検証)
import { z } from 'zod'

export const QUIZ_PROBLEM_SET_ACTION = {
  // GET
  listQuizProblemSets: { method: 'GET', action: 'list-quiz-problem-sets' },

  // POST
  saveQuizProblemSet: { method: 'POST', action: 'save-quiz-problem-set' },
  deleteQuizProblemSet: { method: 'POST', action: 'delete-quiz-problem-set' },
} as const

export type QuizProblemSetActionName = (typeof QUIZ_PROBLEM_SET_ACTION)[keyof typeof QUIZ_PROBLEM_SET_ACTION]['action']

export const QUIZ_CHOICE_MAX = 4
export const QUIZ_SET_NAME_MAX_LENGTH = 100
export const QUIZ_QUESTION_MAX_LENGTH = 500
export const QUIZ_CHOICE_MAX_LENGTH = 200
export const QUIZ_PROBLEM_MAX = 200

/** ID(ファイル名に使うので、英数字・_・- だけ) */
export const QuizIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)

export const QuizProblemSchema = z.object({
  id: QuizIdSchema,
  question: z.string().trim().min(1).max(QUIZ_QUESTION_MAX_LENGTH),
  choices: z.array(z.string().max(QUIZ_CHOICE_MAX_LENGTH)).max(QUIZ_CHOICE_MAX),
})
export type QuizProblem = z.infer<typeof QuizProblemSchema>

export const QuizProblemSetSchema = z.object({
  id: QuizIdSchema,
  name: z.string().trim().min(1).max(QUIZ_SET_NAME_MAX_LENGTH),
  problems: z.array(QuizProblemSchema).max(QUIZ_PROBLEM_MAX),
})
export type QuizProblemSet = z.infer<typeof QuizProblemSetSchema>

export const SaveQuizProblemSetRequestSchema = z.object({ problemSet: QuizProblemSetSchema })
export const ListQuizProblemSetsResponseSchema = z.array(QuizProblemSetSchema)
