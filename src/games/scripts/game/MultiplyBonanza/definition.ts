// products/src/games/scripts/game/MultiplyBonanza/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { docsLink } from '@/maps/games/GameScriptMap'
import { multiplyBonanzaMeta } from './meta'

export const multiplyBonanzaGame = defineGameScript({
  key: 'MultiplyBonanza',
  loader: () => import('./execute'),
  meta: multiplyBonanzaMeta,
  icon: 'Flower2',
  link: docsLink('2025-Q4/BomberSpin/MultiplyBonanza.md', '2025-Q4/BomberSpin/BomberSpinSakura.webp'),
})
