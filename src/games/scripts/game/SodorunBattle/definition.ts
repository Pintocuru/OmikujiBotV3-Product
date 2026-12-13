// products/src/games/scripts/game/SodorunBattle/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { sodorunBattleMeta } from './meta'

export const sodorunBattleGame = defineGameScript({
  key: 'SodorunBattle',
  loader: () => import('./execute'),
  meta: sodorunBattleMeta,
  icon: 'Swords',
})
