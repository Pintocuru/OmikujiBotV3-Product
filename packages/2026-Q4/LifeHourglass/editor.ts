// products/packages/2026-Q4/LifeHourglass/editor.ts
import EditorApp from '@/editor/App.vue'
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import '@assets/styles/DaisyUi.css'
import { registerStandardLifeHourglassComponents } from '@product/ui/counter/LifeHourglass/components/standard/register'
import { definePackage } from '@/register/definePackage'
import { addMessages } from '@/i18n/editorI18n'
import { privateMessages } from '@product/i18n'
import { registerUiKindIcons } from '@/maps/OmikujiData/ui/UiKindMap'
import { lifeHourglassUi } from '@product/ui/counter/LifeHourglass/definition'
import { registerUiLayoutMap } from '@/ui/uiLayoutMap'

// Product の翻訳とアイコンを、UI エディターの登録より先に追加する
addMessages(privateMessages)
registerUiKindIcons({ lifeHourglass: lifeHourglassUi.icon })

// 選択中レイアウトから設定画面を引けるようにする
registerUiLayoutMap({
  lifeHourglass: ['lifeHourglass'],
})

definePackage({
  kind: 'lifeHourglass',
  layout: 'lifeHourglass',
  loader: () => import('@product/layout/2026-Q4/LifeHourglass/LifeHourglass.vue'),
  registerComponents: registerStandardLifeHourglassComponents,
  editor: () => import('@product/ui/counter/LifeHourglass/editor/LifeHourglassEditor.vue'),
})

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountEditor = () => {
  createAppNotOneSDK(EditorApp)
}
