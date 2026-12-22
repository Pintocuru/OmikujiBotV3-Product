// products/src/types/ui/game/QuizChoiceData.ts

/** QuizChoice の表示データ */
export interface QuizChoiceData {
  /** 問題文。空文字なら全体を非表示 */
  question: string
  /** 選択肢(0〜4個。5個目以降は表示しない) */
  choices: string[]
  /** 強調する選択肢の番号(1始まり)。null・範囲外は強調なし */
  highlight: number | null
}
