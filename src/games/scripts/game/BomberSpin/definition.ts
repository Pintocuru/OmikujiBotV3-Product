// products/src/games/scripts/game/BomberSpin/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { docsLink } from '@/maps/games/GameScriptMap'
import { bomberSpinMeta } from './meta'

export const bomberSpinGame = defineGameScript({
  key: 'BomberSpin',
  loader: () => import('./execute'),
  meta: bomberSpinMeta,
  icon: 'Bomb',
  link: docsLink('2025-Q4/BomberSpin/BomberSpin.md', '2025-Q4/BomberSpin/BomberSpin.webp'),
})
