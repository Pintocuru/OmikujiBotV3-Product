// products/src/console/control/BingoConsole/definition.ts
import { defineConsoleView } from '@/register/defineConsoleView'

export const bingoConsoleView = defineConsoleView({
  key: 'bingoConsole',
  loader: () => import('./BingoConsole.vue'),
  meta: { label: 'ビンゴ', icon: 'LayoutGrid', category: 'control', launch: 'embedded' },
})
