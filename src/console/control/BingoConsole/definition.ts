// products/src/console/control/BingoConsole/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const bingoConsoleView = defineConsoleView({
  key: 'bingoConsole',
  loader: () => import('./BingoConsole.vue'),
  meta: {
    label: 'ビンゴ',
    labelKey: 'consoleViews.bingoConsole.label',
    icon: 'LayoutGrid',
    category: 'control',
    launch: 'embedded',
  },
})
