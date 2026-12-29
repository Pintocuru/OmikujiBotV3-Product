// products/src/ui/user/QuizChoice/useQuizChoiceView.ts
import { computed, type CSSProperties } from 'vue'
import { getQuizChoiceDefaultColor } from '@product/types/ui'
import type { QuizChoiceComponentProps } from './QuizChoiceRegistry'

const MARKS = ['A', 'B', 'C', 'D'] as const
/** これより長い問題文は文字を1段小さくする */
const LONG_QUESTION_LENGTH = 40

/**
 * 全バリエーション共通の表示用データ
 * 配色は CSS 変数 (--qc-name / --qc-text / --qc-bg / --qc-accent / --qc-item / --qc-border) にする
 */
export function useQuizChoiceView(props: QuizChoiceComponentProps) {
  const items = computed(() =>
    props.data.choices.slice(0, MARKS.length).map((text, index) => ({
      mark: MARKS[index],
      text,
      highlight: props.data.highlight === index + 1,
      count: props.counts?.[index],
    }))
  )

  const rootClass = computed(() => ({
    // 範囲外の highlight では他の選択肢を薄くしない
    'has-highlight': items.value.some((item) => item.highlight),
    'is-long': props.data.question.length > LONG_QUESTION_LENGTH,
  }))

  const colorVars = computed<CSSProperties>(() => {
    const color = props.settings.color ?? getQuizChoiceDefaultColor(props.settings.component)
    return {
      '--qc-name': color.name,
      '--qc-text': color.text,
      '--qc-bg': color.background,
      '--qc-accent': color.accent,
      '--qc-item': `color-mix(in srgb, ${color.text} 12%, ${color.background})`,
      '--qc-border': `color-mix(in srgb, ${color.text} 35%, ${color.background})`,
    }
  })

  return { items, rootClass, colorVars }
}
