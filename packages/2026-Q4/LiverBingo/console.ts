// products/packages/2026-Q4/LiverBingo/console.ts
import App from '@/console/App.vue'
import { createBaseApp } from '@/common/EntryCore/core'
import { registerConsoleViewDefinitions } from '@/register/defineConsoleView'
import { bingoConsoleView } from '@product/console/control/BingoConsole/definition'
import '@assets/styles/DaisyUi.css'

// LiverBingo の操作画面だけを、このパッケージの LiveConsole に登録する
registerConsoleViewDefinitions([bingoConsoleView])

createBaseApp(App).mount('#App')
