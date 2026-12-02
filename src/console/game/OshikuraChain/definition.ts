// products/src/console/game/OshikuraChain/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const oshikuraChainView = defineConsoleView({
  key: 'oshikuraChain',
  loader: () => import('./OshikuraChain.vue'),
  meta: {
    label: 'おしくらチェイン',
    labelKey: 'consoleViews.oshikuraChain.label',
    icon: 'Swords',
    category: 'game',
    launch: 'window',
    windowSize: { width: 704, height: 488 },
  },
})
