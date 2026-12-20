// products/src/games/scripts/game/DwarfBomb/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { dwarfBombMeta } from './meta'

export const dwarfBombGame = defineGameScript({
  key: 'DwarfBomb',
  loader: () => import('./execute'),
  meta: dwarfBombMeta,
  icon: 'Rabbit',
})
