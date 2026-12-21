// products/src/console/control/ContestRank/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const contestRankView = defineConsoleView({
  key: 'contestRank',
  loader: () => import('./ContestRank.vue'),
  meta: {
    label: 'コンテストランク',
    labelKey: 'consoleViews.contestRank.label',
    icon: 'Trophy',
    category: 'control',
    // 直前の移行を「戻す」ための記録が、タブの切り替えで消えないように、別ウィンドウで開く
    launch: 'window',
    windowSize: { width: 860, height: 820 },
  },
})
