// products/src/ui/user/QuizChoice/QuizChoiceRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from '@/ui/common/uiComponentRegistry'
import type { QuizChoiceComponent, QuizChoiceData, QuizChoiceType } from '@product/types/ui'

const UI_NAME = 'quizChoice'

/** 各コンポーネントが Selector から受け取る props */
export type QuizChoiceComponentProps = {
  settings: QuizChoiceType
  /** 表示データ(question が空なら全体を非表示) */
  data: QuizChoiceData
  /** 選択肢ごとの回答人数。表示しないときは undefined */
  counts?: number[]
}

export type QuizChoiceComponentDefinition = UiComponentDefinition
export type QuizChoiceUiComponentSets = UiComponentSets

// 共通 UI コンポーネント登録
export const registerQuizChoiceComponents = (sets: QuizChoiceUiComponentSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getQuizChoiceComponentSets = () => getUiComponentSets(UI_NAME)
export const getQuizChoiceComponent = (id: string) => getUiComponent(UI_NAME, id)

/** 登録済みの ID かどうか */
export const isKnownQuizChoiceComponent = (id: string): id is QuizChoiceComponent => hasUiComponent(UI_NAME, id)
