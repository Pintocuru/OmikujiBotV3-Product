// products/packages/common/GreedyChocolate/editor.ts
import EditorApp from '@/editor/App.vue'
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import { registerLayout, registerUi } from '@/ui/uiRegistry'
import { registerBubbleBubbleComponents } from '@/ui/bot/CommentBubble/components/bubble/register'
import '@assets/styles/DaisyUi.css'
import { registerUiEditor } from '@/editor/ui/uiEditorRegistry'
import { registerGameScriptDefinitions } from '@/register/defineGameScript'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'

const commentBubbleLayout = () => import('@/layout/common/CommentBubble/CommentBubble.vue')

// レイアウト
registerLayout({ commentBubble: commentBubbleLayout })

// UI
registerUi({ commentBubble: commentBubbleLayout })
registerBubbleBubbleComponents()

// UIエディター
registerUiEditor({ commentBubble: () => import('@/ui/bot/CommentBubble/editor/CommentBubbleEditor.vue') })

// gameScript
registerGameScriptDefinitions([gouseiSuikaGame])

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountEditor = () => {
  createAppNotOneSDK(EditorApp)
}
