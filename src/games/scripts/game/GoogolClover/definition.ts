// products/src/games/scripts/game/GoogolClover/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { docsLink } from '@/maps/games/GameScriptMap'
import { googolCloverMeta } from './meta'

export const googolCloverGame = defineGameScript({
  key: 'GoogolClover',
  loader: () => import('./execute'),
  meta: googolCloverMeta,
  icon: 'Clover',
  link: docsLink('GoogolClover/GoogolClover.md', 'GoogolClover/GoogolClover.webp'),
})
