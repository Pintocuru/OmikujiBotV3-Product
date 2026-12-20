// products/src/games/scripts/game/BomberSpin/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { bomberSpinMeta } from './meta'

export const bomberSpinGame = defineGameScript({
  key: 'BomberSpin',
  loader: () => import('./execute'),
  meta: bomberSpinMeta,
  icon: 'Bomb',
})
