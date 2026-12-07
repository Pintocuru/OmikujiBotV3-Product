// products/src/layout/common/greedyChocolate.layout.ts
// 複数の UI(画像・おみくじパネル・フキダシ)を組み合わせたレイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleRuntime } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelRuntime } from '@/ui/bot/KujibikiPanel/definition'

export const greedyChocolateLayout = defineLayout({
  key: 'greedyChocolate',
  loader: () => import('@product/layout/common/GreedyChocolate.vue'),
  uis: [characterStageRuntime, kujibikiPanelRuntime, commentBubbleRuntime],
})
