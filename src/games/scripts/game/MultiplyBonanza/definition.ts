// products/src/games/scripts/game/MultiplyBonanza/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { multiplyBonanzaMeta } from './meta'

export const multiplyBonanzaGame = defineGameScript({
  key: 'MultiplyBonanza',
  loader: () => import('./execute'),
  meta: multiplyBonanzaMeta,
  icon: 'Flower2',
})
