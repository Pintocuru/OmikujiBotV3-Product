// products/src/games/scripts/game/DwarfBomb/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { docsLink } from '@/maps/games/GameScriptMap'
import { dwarfBombMeta } from './meta'

export const dwarfBombGame = defineGameScript({
  key: 'DwarfBomb',
  loader: () => import('./execute'),
  meta: dwarfBombMeta,
  icon: 'Rabbit',
  link: docsLink('2025-Q4/BomberSpin/DwarfBomb.md', '2025-Q4/BomberSpin/BomberSpinDwarf.webp'),
})
