// products/src/ui/user/QuizChoice/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { QuizChoiceSlotKeys } from '@product/types/generator/scripts/BotMessageSlotMap'
import { registerStandardQuizChoiceComponents } from '@product/ui/user/QuizChoice/components/standard/register'

export const quizChoiceUi = defineUi({
  kind: 'quizChoice',
  icon: 'ListChecks',
  loader: () => import('@product/ui/user/QuizChoice/QuizChoice.vue'),
  editor: {
    editor: () => import('@product/ui/user/QuizChoice/editor/QuizChoiceEditor.vue'),
    preview: () => import('@product/ui/user/QuizChoice/editor/QuizChoiceMessagePreview.vue'),
  },
  // 表示は slots のみ。投稿は投稿stepが担う
  messageSpec: {
    slots: QuizChoiceSlotKeys,
    postSlots: ['question', 'choice1', 'choice2', 'choice3', 'choice4'],
    postSeparator: '\n',
  },
  // 表示バリエーション(components/standard の standard / card / row / tv)
  registerComponents: (select) => registerStandardQuizChoiceComponents(select),
})
