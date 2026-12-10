// products/packages/2026-Q4/OshikuraChain/console.ts
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { gameLogView } from '@/console/log/GameLog/definition'
import { oshikuraChainView } from '@product/console/game/OshikuraChain/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面 (ゲーム本体と、その記録を見る GameLog)
startConsole([oshikuraChainView, gameLogView], LiveConsole)
