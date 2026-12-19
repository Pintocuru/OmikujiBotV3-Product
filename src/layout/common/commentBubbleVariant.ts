// products/src/layout/common/commentBubbleVariant.ts
// 本体の CommentBubble に Product の messageBoard セットを足した runtime / レイアウト
// 同じ manifest 内で同じ kind の runtime は 1 つの定義オブジェクトを共有する(別オブジェクトだと登録時に例外になる)
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleRuntime } from '@/ui/bot/CommentBubble/definition'
import { commentBubbleLayout } from '@/layout/commentBubble.layout'
import { registerMessageBoardBubbleComponents } from '@product/ui/bot/CommentBubble/components/messageBoard/register'
import { registerToastBubbleComponents } from '@product/ui/bot/CommentBubble/components/toast/register'

export const commentBubbleProductRuntime = {
  ...commentBubbleRuntime,
  registerComponents: (select: ReadonlySet<string>) => {
    commentBubbleRuntime.registerComponents?.(select)
    registerMessageBoardBubbleComponents(select)
    registerToastBubbleComponents(select)
  },
}

export const commentBubbleProductLayout = defineLayout({
  ...commentBubbleLayout,
  uis: [commentBubbleProductRuntime, characterStageRuntime],
})
