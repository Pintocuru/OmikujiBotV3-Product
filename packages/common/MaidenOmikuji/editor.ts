// products/packages/common/MaidenOmikuji/editor.ts
import EditorApp from '@/editor/App.vue'
import { startEditor } from '@/register/start/startEditor'
import { manifest } from './manifest'
import '@assets/styles/DaisyUi.css'

// エディター定義は manifest のレイアウトから導出される(uiEditorAttachments が解決する)
startEditor(manifest, EditorApp)
