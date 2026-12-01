// products/packages/common/GreedyChocolate/main.ts
import App from '@/generator/App.vue'
import { createAppOneSDK } from '@/common/EntryCore/core'
import { registerLayout, registerUi } from '@/ui/uiRegistry'
import { registerCommentBubbleEditor } from '@packages/_shared/commentBubbleEditor'
import { registerBubbleBubbleComponents } from '@/ui/bot/CommentBubble/components/bubble/register'
import '@assets/styles/DaisyUiObs.css'

const commentBubbleLayout = () => import('@/layout/common/CommentBubble/CommentBubble.vue')

registerUi({ commentBubble: commentBubbleLayout })
registerLayout({ commentBubble: commentBubbleLayout })
registerBubbleBubbleComponents()
registerCommentBubbleEditor()

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountGenerator = () => {
  createAppOneSDK(App)
}
