// products/packages/2026-Q4/BigBangFortune/editor.ts
import EditorApp from '@/editor/App.vue'
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import { definePackage } from '@/register/definePackage'
import { registerFortuneKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/fortune/register'
import '@assets/styles/DaisyUi.css'

definePackage({
  kind: 'kujibikiPanel',
  layout: 'kujibikiPanel',
  loader: () => import('@/layout/common/KujibikiPanel/KujibikiPanel.vue'),
  registerComponents: registerFortuneKujibikiComponents,
  editor: () => import('@/ui/bot/KujibikiPanel/editor/KujibikiPanelEditor.vue'),
})

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountEditor = () => {
  createAppNotOneSDK(EditorApp)
}
