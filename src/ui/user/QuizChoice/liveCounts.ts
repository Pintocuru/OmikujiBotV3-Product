// products/src/ui/user/QuizChoice/liveCounts.ts
// Console が送った回答人数のうち、表示してよいものを取り出す
import type { QuizChoiceData, QuizChoiceStateType } from '@product/types/ui'

/** この時間、送り直しがなければ人数を消す(Console を閉じた場合など) */
export const COUNTS_TTL_MS = 15_000

export const liveCounts = (
  state: QuizChoiceStateType | null,
  shown: QuizChoiceData,
  now: number
): number[] | undefined => {
  if (!state?.counts || state.sentAt === undefined) return undefined
  // slots の表示には付けない
  if (state.data !== shown || now - state.sentAt > COUNTS_TTL_MS) return undefined
  return state.counts
}
