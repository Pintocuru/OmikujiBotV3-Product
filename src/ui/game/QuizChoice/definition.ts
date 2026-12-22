// products/src/ui/game/QuizChoice/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { QuizChoiceSlotKeys } from '@product/types/generator/scripts/BotMessageSlotMap'

export const quizChoiceUi = defineUi({
  kind: 'quizChoice',
  icon: 'ListChecks',
  loader: () => import('@product/ui/game/QuizChoice/QuizChoice.vue'),
  editor: {
    editor: () => import('@product/ui/game/QuizChoice/editor/QuizChoiceEditor.vue'),
    preview: () => import('@product/ui/game/QuizChoice/editor/QuizChoiceMessagePreview.vue'),
  },
  // 表示は slots のみ。投稿は投稿stepが担う
  messageSpec: {
    bubble: false,
    slots: QuizChoiceSlotKeys,
    postSlots: ['question', 'choice1', 'choice2', 'choice3', 'choice4'],
    postSeparator: '\n',
  },
})
