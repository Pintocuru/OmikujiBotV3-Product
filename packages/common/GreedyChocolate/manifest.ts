// products/packages/common/GreedyChocolate/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { greedyChocolateLayout } from '@product/layout/common/greedyChocolate.layout'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'

export const manifest = defineManifest({
  layouts: [greedyChocolateLayout],
  games: [gouseiSuikaGame],
  componentSets: {
    commentBubble: ['bubble'],
    kujibikiPanel: ['standard'],
    gameRanking: ['standard'],
  },
})
