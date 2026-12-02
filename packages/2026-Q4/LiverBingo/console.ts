// products/packages/2026-Q4/LiverBingo/console.ts
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { bingoConsoleView } from '@product/console/control/BingoConsole/definition'
import '@assets/styles/DaisyUi.css'

// LiverBingo の操作画面だけを、このパッケージの LiveConsole に登録する
startConsole([bingoConsoleView], LiveConsole)
