// products/packages/wip/OshikuraChain/console.ts
import LiveConsole from '@/console/App.vue'
import { createBaseApp } from '@/common/EntryCore/core'
import { registerConsoleViewDefinitions } from '@/register/defineConsoleView'
import { gameLogView } from '@/console/log/GameLog/definition'
import { oshikuraChainView } from '@product/console/game/OshikuraChain/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面 (ゲーム本体と、その記録を見る GameLog)
registerConsoleViewDefinitions([oshikuraChainView, gameLogView])

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountConsole = () => {
  createBaseApp(LiveConsole).mount('#App')
}
