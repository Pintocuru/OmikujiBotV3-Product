// products/src/manager/services/quizProblemSetApi.ts
import { registerActionErrorMessages } from '@/manager/services/apiServiceUtils'
import { BaseApiClient } from '@/manager/services/baseApiClient'
import {
  ListQuizProblemSetsResponseSchema,
  QUIZ_PROBLEM_SET_ACTION,
  type QuizProblemSet,
  type QuizProblemSetActionName,
} from '@product/types/api'

const ERROR_MESSAGES: Record<QuizProblemSetActionName, string> = {
  'list-quiz-problem-sets': '問題セット一覧の取得に失敗しました',
  'save-quiz-problem-set': '問題セットの保存に失敗しました',
  'delete-quiz-problem-set': '問題セットの削除に失敗しました',
}
registerActionErrorMessages(ERROR_MESSAGES)

class QuizProblemSetApiService extends BaseApiClient {
  async list(): Promise<QuizProblemSet[]> {
    const response = await this.get(QUIZ_PROBLEM_SET_ACTION.listQuizProblemSets.action)
    this.validateResponse(response, ERROR_MESSAGES['list-quiz-problem-sets'])
    return ListQuizProblemSetsResponseSchema.parse(response.data)
  }

  /** 同じ id なら上書き */
  async save(problemSet: QuizProblemSet): Promise<void> {
    const response = await this.post(QUIZ_PROBLEM_SET_ACTION.saveQuizProblemSet.action, { problemSet })
    this.validateResponse(response, ERROR_MESSAGES['save-quiz-problem-set'])
  }

  async remove(id: string): Promise<void> {
    const response = await this.post(QUIZ_PROBLEM_SET_ACTION.deleteQuizProblemSet.action, { id })
    this.validateResponse(response, ERROR_MESSAGES['delete-quiz-problem-set'])
  }
}

export const quizProblemSetApi = new QuizProblemSetApiService()
