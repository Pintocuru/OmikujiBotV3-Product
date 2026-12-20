// products/src/games/scripts/game/GoogolClover/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { googolCloverMeta } from './meta'

export const googolCloverGame = defineGameScript({
  key: 'GoogolClover',
  loader: () => import('./execute'),
  meta: googolCloverMeta,
  icon: 'Clover',
})
