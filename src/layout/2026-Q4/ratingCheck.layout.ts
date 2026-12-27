// products/src/layout/2026-Q4/ratingCheck.layout.ts
// 格付けチェック: ランク一覧(CampFesta ratingCheck)と問題表示(QuizChoice)を1画面に出すレイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { campFestaUi } from '@product/ui/user/CampFesta/definition'
import { quizChoiceUi } from '@product/ui/user/QuizChoice/definition'

export const ratingCheckLayout = defineLayout({
  key: 'ratingCheck',
  loader: () => import('@product/layout/2026-Q4/RatingCheck.vue'),
  uis: [campFestaUi, quizChoiceUi],
})
