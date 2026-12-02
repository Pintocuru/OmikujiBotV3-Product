// products/src/console/game/WordAlchemy/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const wordAlchemyView = defineConsoleView({
  key: 'wordAlchemy',
  loader: () => import('./WordAlchemy.vue'),
  meta: {
    label: '言葉の錬金術',
    labelKey: 'consoleViews.wordAlchemy.label',
    icon: 'Sparkles',
    category: 'game',
    launch: 'window',
    windowSize: { width: 768, height: 552 },
  },
})
