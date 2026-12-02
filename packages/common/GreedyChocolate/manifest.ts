// products/packages/common/GreedyChocolate/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/defineManifest'
import { greedyChocolateLayout } from '@product/layout/greedyChocolate.layout'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'

export const manifest = defineManifest({
  layouts: [greedyChocolateLayout],
  games: [gouseiSuikaGame],
  componentSets: {
    commentBubble: ['bubble', 'messageBoard'],
    kujibikiPanel: ['standard', 'fortune', 'special'],
  },
})
