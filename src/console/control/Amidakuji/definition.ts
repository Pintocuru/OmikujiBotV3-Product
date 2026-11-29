// products/src/console/control/Amidakuji/definition.ts
import { defineConsoleView } from '@/register/defineConsoleView'

export const amidakujiView = defineConsoleView({
  key: 'amidakuji',
  loader: () => import('./Amidakuji.vue'),
  meta: {
    label: 'あみだくじ',
    icon: 'Shuffle',
    category: 'control',
    launch: 'window',
    windowSize: { width: 960, height: 540 },
  },
})
