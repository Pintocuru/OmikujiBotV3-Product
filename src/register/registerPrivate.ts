// products/src/register/registerPrivate.ts
// 開発用の入口(src/main.ts / src/console/main.ts の DEV から呼ばれる)。本体の登録も含めて行う
import { registerForEditor } from '@/register/registerManifest'
import { registerConsoleViewDefinitions } from '@/register/defineConsoleView'
import { addMessages } from '@/i18n/editorI18n'
import { addConsoleMessages } from '@/i18n/consoleI18n'
import { privateMessages, privateConsoleMessages } from '@product/i18n'
import { devManifest, devEditors, devConsoleViews } from '@product/register/devManifest'

// 全てのプライベート定義を登録
export const registerAllPrivate = () => {
  // 翻訳を、UI エディターの登録より先に追加する
  addMessages(privateMessages)
  addConsoleMessages(privateConsoleMessages)
  registerForEditor(devManifest, devEditors)
  registerConsoleViewDefinitions(devConsoleViews)
}
