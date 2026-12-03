// products/packages/wip/RollPlay/console.ts
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { gameLogView } from '@/console/log/GameLog/definition'
import { rollPlayView } from '@product/console/game/RollPlay/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面 (ゲーム本体と、その記録を見る GameLog)
startConsole([rollPlayView, gameLogView], LiveConsole)
