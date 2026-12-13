// products/src/console/game/ReactionRescue/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const reactionRescueView = defineConsoleView({
  key: 'reactionRescue',
  loader: () => import('./ReactionRescue.vue'),
  meta: {
    label: 'リアクションレスキュー',
    labelKey: 'reactionRescue.label',
    icon: 'Bomb',
    category: 'game',
    launch: 'window',
    windowSize: { width: 704, height: 440 },
  },
})
