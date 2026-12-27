// products/src/ui/user/QuizChoice/quizChoiceSource.ts
import { shallowRef } from 'vue'
import type { QuizChoiceData } from '@product/types/ui'
import { buildQuizChoiceData } from './quizChoiceData'

/** 表示データの出どころ(slots と Console 共有ステート)の優先順位を持つ */
export const createQuizChoiceSource = (initial: QuizChoiceData) => {
  const data = shallowRef(initial)
  let consoleControlled = false

  return {
    data,
    applySlots(next: QuizChoiceData) {
      if (!consoleControlled) data.value = next
    },
    /** 空 question は明示的な非公開。以後も slots には戻さない */
    applyConsole(next: QuizChoiceData) {
      consoleControlled = true
      data.value = next
    },
    /** 共有ステートが消えた(サーバー再起動)。過去の表示は残さず、次の投稿から slots を使う */
    reset() {
      if (!consoleControlled) return
      consoleControlled = false
      data.value = buildQuizChoiceData(undefined)
    },
  }
}
