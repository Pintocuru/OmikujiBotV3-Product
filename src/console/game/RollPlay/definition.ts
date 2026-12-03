// products/src/console/game/RollPlay/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const rollPlayView = defineConsoleView({
  key: 'rollPlay',
  loader: () => import('./RollPlay.vue'),
  meta: {
    label: 'ロールプレイ',
    labelKey: 'consoleViews.rollPlay.label',
    icon: 'RotateCw',
    category: 'game',
    launch: 'window',
    windowSize: { width: 768, height: 552 },
  },
})
