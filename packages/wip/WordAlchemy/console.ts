// products/packages/wip/WordAlchemy/console.ts
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { gameLogView } from '@/console/log/GameLog/definition'
import { wordAlchemyView } from '@product/console/game/WordAlchemy/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面 (ゲーム本体と、その記録を見る GameLog)
startConsole([wordAlchemyView, gameLogView], LiveConsole)
