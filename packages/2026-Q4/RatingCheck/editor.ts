// products/packages/2026-Q4/RatingCheck/editor.ts
import EditorApp from '@/editor/App.vue'
import { startEditor } from '@/register/start/startEditor'
import { addMessages } from '@/i18n/editorI18n'
import { privateMessages } from '@product/i18n'
import { manifest } from './manifest'
import '@product/register/productEditorAttachments'
import '@assets/styles/DaisyUi.css'

// Product の翻訳を、UI エディターの登録より先に追加する
addMessages(privateMessages)

// エディター定義は manifest のレイアウトから導出される(uiEditorAttachments が解決する)
startEditor(manifest, EditorApp)
