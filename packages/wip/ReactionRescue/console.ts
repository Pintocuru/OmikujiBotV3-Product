// products/packages/wip/ReactionRescue/console.ts
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { gameLogView } from '@/console/log/GameLog/definition'
import { reactionRescueView } from '@product/console/game/ReactionRescue/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面 (ゲーム本体と、その記録を見る GameLog)
startConsole([reactionRescueView, gameLogView], LiveConsole)
