// products/src/ui/game/QuizChoice/quizChoiceData.ts
import type { BotMessageSlotsType } from '@product/types/generator'
import type { QuizChoiceData } from '@product/types/ui'

const CHOICE_KEYS = ['choice1', 'choice2', 'choice3', 'choice4'] as const

/** 投稿の slots を表示データにする。末尾の空の選択肢は落とす(途中の空欄は番号を保つため残す) */
export const buildQuizChoiceData = (slots: BotMessageSlotsType | null | undefined): QuizChoiceData => {
  const text = (key: string) => String(slots?.[key] ?? '').trim()

  const choices = CHOICE_KEYS.map(text)
  while (choices.length && !choices[choices.length - 1]) choices.pop()

  const highlight = Number(text('highlight'))
  return {
    question: text('question'),
    choices,
    highlight: Number.isInteger(highlight) && highlight > 0 ? highlight : null,
  }
}

/** quizChoice 宛ての最新の投稿(slots あり)の表示データ。なければ非表示になる空データ */
export const findQuizChoiceData = (
  messages: readonly { uiKey: string; slots?: BotMessageSlotsType }[]
): QuizChoiceData => {
  const latest = [...messages]
    .reverse()
    .find((m) => m.uiKey === 'quizChoice' && m.slots && Object.keys(m.slots).length > 0)
  return buildQuizChoiceData(latest?.slots)
}
