// products/packages/2026-Q4/SesupinSpiki/editor.ts
import EditorApp from '@/editor/App.vue'
import { startEditor } from '@/register/start/startEditor'
import { manifest } from './manifest'
import '@product/register/productEditorAttachments'
import '@assets/styles/DaisyUi.css'

// エディター定義は manifest のレイアウトから導出される(uiEditorAttachments が解決する)
startEditor(manifest, EditorApp)
