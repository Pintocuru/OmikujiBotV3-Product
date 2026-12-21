// products/src/layout/common/greedyChocolate.layout.ts
// 複数の UI(画像・おみくじパネル・フキダシ・ゲームランキング)を組み合わせたレイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleProductRuntime } from '@product/layout/common/commentBubbleVariant'
import { kujibikiPanelProductRuntime } from '@product/layout/common/kujibikiPanelVariant'
import { gameRankingProductRuntime } from '@product/layout/common/gameRankingVariant'

export const greedyChocolateLayout = defineLayout({
  key: 'greedyChocolate',
  loader: () => import('@product/layout/common/GreedyChocolate.vue'),
  uis: [characterStageRuntime, kujibikiPanelProductRuntime, commentBubbleProductRuntime, gameRankingProductRuntime],
})
