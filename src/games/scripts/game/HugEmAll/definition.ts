// products/src/games/scripts/game/HugEmAll/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { hugEmAllMeta } from './meta'

export const hugEmAllGame = defineGameScript({
  key: 'HugEmAll',
  loader: () => import('./execute'),
  meta: hugEmAllMeta,
  icon: 'Swords',
})
