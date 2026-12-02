// products/src/games/scripts/tool/FortuneRanking/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { fortuneRankingMeta } from './meta'

export const fortuneRankingGame = defineGameScript({
  key: 'FortuneRanking',
  loader: () => import('./execute'),
  meta: fortuneRankingMeta,
  icon: 'Sparkles',
})
