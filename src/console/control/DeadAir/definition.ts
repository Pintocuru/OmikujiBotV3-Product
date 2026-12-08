// products/src/console/control/DeadAir/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const deadAirView = defineConsoleView({
  key: 'deadAir',
  loader: () => import('./DeadAir.vue'),
  meta: {
    label: '15分後に初見が来ないと',
    labelKey: 'deadAir.label',
    icon: 'Bomb',
    category: 'control',
    // 進行中のタイマーが、タブの切り替えで消えないように、別ウィンドウで開く
    launch: 'window',
    windowSize: { width: 720, height: 760 },
  },
})
