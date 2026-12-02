// products/src/register/registerPrivate.ts
// 開発用の入口(src/main.ts / src/console/main.ts の DEV から呼ばれる)。本体の登録も含めて行う
import '@product/register/productEditorAttachments' // Product 固有 UI のエディター添付(導出の前に登録)
import { registerForEditor } from '@/register/manifest/registerManifest'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import { registerConsoleViewDefinitions } from '@/register/define/defineConsoleView'
import { addMessages } from '@/i18n/editorI18n'
import { addConsoleMessages } from '@/i18n/consoleI18n'
import { privateMessages, privateConsoleMessages } from '@product/i18n'
import { devManifest, devConsoleViews } from '@product/register/devManifest'

// 全てのプライベート定義を登録
export const registerAllPrivate = () => {
  // 翻訳
  addMessages(privateMessages)
  // Console
  addConsoleMessages(privateConsoleMessages)
  // editor
  registerForEditor(devManifest, resolveManifestEditors(devManifest))
  // ??
  registerConsoleViewDefinitions(devConsoleViews)
}
