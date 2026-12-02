// products/src/games/scripts/tool/SnipeTimer/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { snipeTimerMeta } from './meta'

export const snipeTimerGame = defineGameScript({
  key: 'SnipeTimer',
  loader: () => import('./execute'),
  meta: snipeTimerMeta,
  icon: 'Timer',
})
