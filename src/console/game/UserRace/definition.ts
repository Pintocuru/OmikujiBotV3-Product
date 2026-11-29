// products/src/console/game/UserRace/definition.ts
import { defineConsoleView } from '@/register/defineConsoleView'

export const userRaceView = defineConsoleView({
  key: 'userRace',
  loader: () => import('./UserRace.vue'),
  meta: {
    label: 'ユーザーレース',
    icon: 'Trophy',
    category: 'game',
    launch: 'window',
    windowSize: { width: 960, height: 540 },
  },
})
