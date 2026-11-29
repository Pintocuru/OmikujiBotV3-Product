// products/packages/2026-Q4/LiverBingo/console.ts
import App from '@/console/App.vue'
import { createBaseApp } from '@/common/EntryCore/core'
import { registerConsoleView } from '@/console/consoleRegistry'
import { registerConsoleViewMetadata } from '@/console/maps/ConsoleViewMap'
import { privateConsoleViewMap } from '@product/console/maps/ConsoleViewMap'
import '@assets/styles/DaisyUi.css'

// LiverBingo の操作画面だけを、このパッケージの LiveConsole に登録する
registerConsoleViewMetadata({
  bingoConsole: privateConsoleViewMap.bingoConsole,
})
registerConsoleView({
  bingoConsole: () => import('@product/console/control/BingoConsole/BingoConsole.vue'),
})

createBaseApp(App).mount('#App')
