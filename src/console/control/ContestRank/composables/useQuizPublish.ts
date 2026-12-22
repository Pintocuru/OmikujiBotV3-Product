// products/src/console/control/ContestRank/composables/useQuizPublish.ts
// 現在の問題を、QuizChoice へ公開する(共有ステートに書くのは Console だけ)
import { ref } from 'vue'
import { liveStateApi } from '@product/manager/services/liveStateApi'
import {
  QUIZ_CHOICE_STATE_KEY,
  QuizChoiceStateSchema,
  type QuizChoiceData,
  type QuizChoiceStateType,
} from '@product/types/ui'
import type { QuizProblem } from '@product/types/api'
import { errorMessageOf } from '@/console/common/composables/useConsoleRefresh'
import { toQuizChoiceData } from '../scripts/quizProblemSet'

export function useQuizPublish() {
  /** 公開中の内容。null は非公開 */
  const published = ref<QuizChoiceData | null>(null)
  const busy = ref(false)
  const error = ref('')

  const send = async (data: QuizChoiceData) => {
    if (busy.value) return
    busy.value = true
    error.value = ''
    try {
      const state: QuizChoiceStateType = { v: 1, data }
      await liveStateApi.save(QUIZ_CHOICE_STATE_KEY, state)
      published.value = data.question ? data : null
    } catch (e) {
      error.value = errorMessageOf(e)
    } finally {
      busy.value = false
    }
  }

  // 画面を開き直しても、公開中の内容を非公開にできるように、サーバーの値を受け取る
  const restore = async () => {
    try {
      const result = await liveStateApi.load(QUIZ_CHOICE_STATE_KEY)
      const parsed = QuizChoiceStateSchema.safeParse(result.value)
      if (parsed.success && parsed.data.data.question && !busy.value) published.value = parsed.data.data
    } catch (e) {
      error.value = errorMessageOf(e)
    }
  }
  void restore()

  const publish = (problem: QuizProblem) => send(toQuizChoiceData(problem))
  const unpublish = () => send({ question: '', choices: [], highlight: null })
  /** 公開中の内容の強調を切り替える(同じ番号なら解除) */
  const highlight = (number: number) => {
    const data = published.value
    if (data) return send({ ...data, highlight: data.highlight === number ? null : number })
  }

  return { published, busy, error, publish, unpublish, highlight }
}
