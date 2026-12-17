// products/src/layout/2026-Q4/sesupinSpiki.layout.ts
// CommentBubble と CookieCounter を1画面に同時に出す個人用レイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleProductRuntime } from '@product/layout/common/commentBubbleVariant'
import { cookieCounterProductRuntime } from '@product/layout/common/cookieCounterVariant'

export const sesupinSpikiLayout = defineLayout({
  key: 'sesupinSpiki',
  loader: () => import('@product/layout/2026-Q4/SesupinSpiki.vue'),
  uis: [characterStageRuntime, commentBubbleProductRuntime, cookieCounterProductRuntime],
})
