// products/src/ui/user/QuizChoice/useQuizChoiceColorVars.ts
import { computed, type CSSProperties } from 'vue'
import type { QuizChoiceType } from '@product/types/ui'

/**
 * 4色設定 (name / text / background / accent) を CSS 変数にする
 * (--qc-name / --qc-text / --qc-bg / --qc-accent)。各コンポーネントのルート要素の style に付ける
 *
 * color 未設定のときは何も流し込まない。各コンポーネントは var(--qc-*, 従来色) の
 * フォールバックで従来どおりの見た目になる。選択肢の背景・枠は text と background から派生させる
 */
export function useQuizChoiceColorVars(getSettings: () => QuizChoiceType) {
  return computed<CSSProperties>(() => {
    const color = getSettings().color
    if (!color) return {}
    return {
      '--qc-name': color.name,
      '--qc-text': color.text,
      '--qc-bg': color.background,
      '--qc-accent': color.accent,
      '--qc-item': `color-mix(in srgb, ${color.text} 12%, ${color.background})`,
      '--qc-border': `color-mix(in srgb, ${color.text} 35%, ${color.background})`,
    }
  })
}
