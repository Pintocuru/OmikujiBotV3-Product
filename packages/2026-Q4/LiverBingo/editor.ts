// products/packages/2026-Q4/LiverBingo/editor.ts
import EditorApp from '@/editor/App.vue'
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import '@assets/styles/DaisyUi.css'
import { definePackage } from '@/register/definePackage'
import { addMessages } from '@/i18n/editorI18n'
import { privateMessages } from '@product/i18n'
import { registerUiKindIcons } from '@/maps/OmikujiData/ui/UiKindMap'
import { privateUiKindIcons } from '@product/maps/OmikujiData/ui/UiKindMap'
import { registerUiLayoutMap } from '@/ui/uiLayoutMap'

// Product の翻訳とアイコンを、UI エディターの登録より先に追加する
addMessages(privateMessages)
registerUiKindIcons(privateUiKindIcons)

// 選択中レイアウトから設定画面を引けるようにする
registerUiLayoutMap({
  liverBingo: ['liverBingo'],
})

definePackage({
  kind: 'liverBingo',
  layout: 'liverBingo',
  loader: () => import('@product/layout/2026-Q4/LiverBingo/LiverBingo.vue'),
  registerComponents: () => {},
  editor: () => import('@product/ui/game/LiverBingo/editor/LiverBingoEditor.vue'),
})

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountEditor = () => {
  createAppNotOneSDK(EditorApp)
}
