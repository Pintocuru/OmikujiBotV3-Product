// products/src/register/registerPrivate.ts
import { registerAll } from '@/register/registerAll'
import { registerAllConsoleViews } from '@/register/registerConsoleViews'
import { registerLayout, type UiLoader } from '@/ui/uiRegistry'
import type { UiLayoutType } from '@/types/OmikujiData'
import { registerUiLayoutMap } from '@/ui/uiLayoutMap'
import { addMessages } from '@/i18n/editorI18n'
import { registerUiDefinitions, type UiDefinition } from '@/register/defineUi'
import { registerGameScriptDefinitions, type GameScriptDefinition } from '@/register/defineGameScript'
import { registerConsoleViewDefinitions, type ConsoleViewDefinition } from '@/register/defineConsoleView'
import { privateMessages } from '@product/i18n'
import { cookieCounterUi } from '@product/ui/counter/CookieCounter/definition'
import { deadAirUi } from '@product/ui/game/DeadAir/definition'
import { flashBannerUi } from '@product/ui/bot/FlashBanner/definition'
import { flightSeatUi } from '@product/ui/user/FlightSeat/definition'
import { labelMakerUi } from '@product/ui/user/LabelMaker/definition'
import { lifeHourglassUi } from '@product/ui/counter/LifeHourglass/definition'
import { liveClockUi } from '@product/ui/bot/LiveClock/definition'
import { liverBingoUi } from '@product/ui/game/LiverBingo/definition'
import { luckyDrawUi } from '@product/ui/user/LuckyDraw/definition'
import { snipeTimerUi } from '@product/ui/counter/SnipeTimer/definition'
import { toastWidgetsUi } from '@product/ui/bot/ToastWidgets/definition'
import { userBoardUi } from '@product/ui/user/UserBoard/definition'
import { userCommentUi } from '@product/ui/comment/UserComment/definition'
import { bomberSpinGame } from '@product/games/scripts/game/BomberSpin/definition'
import { dwarfBombGame } from '@product/games/scripts/game/DwarfBomb/definition'
import { multiplyBonanzaGame } from '@product/games/scripts/game/MultiplyBonanza/definition'
import { googolCloverGame } from '@product/games/scripts/game/GoogolClover/definition'
import { hugEmAllGame } from '@product/games/scripts/game/HugEmAll/definition'
import { fortuneRankingGame } from '@product/games/scripts/tool/FortuneRanking/definition'
import { snipeTimerGame } from '@product/games/scripts/tool/SnipeTimer/definition'
import { bingoConsoleView } from '@product/console/control/BingoConsole/definition'
import { amidakujiView } from '@product/console/control/Amidakuji/definition'
import { userRaceView } from '@product/console/game/UserRace/definition'
import { oshikuraChainView } from '@product/console/game/OshikuraChain/definition'
import { wordAlchemyView } from '@product/console/game/WordAlchemy/definition'
import { privateUiLayoutMap } from '@product/ui/uiLayoutMap'

// UI 定義(1 UI = 1 定義)。UI を追加するときは各 UI の definition.ts を作り、ここに足す
const uiDefinitions: UiDefinition[] = [
  cookieCounterUi,
  deadAirUi,
  flashBannerUi,
  flightSeatUi,
  labelMakerUi,
  lifeHourglassUi,
  liveClockUi,
  liverBingoUi,
  luckyDrawUi,
  snipeTimerUi,
  toastWidgetsUi,
  userBoardUi,
  userCommentUi,
]

// ゲームスクリプト(1 スクリプト = 1 定義)
const gameScriptDefinitions: GameScriptDefinition[] = [
  bomberSpinGame,
  dwarfBombGame,
  multiplyBonanzaGame,
  googolCloverGame,
  hugEmAllGame,
  fortuneRankingGame,
  snipeTimerGame,
]

// コンソール画面(1 画面 = 1 定義。タブの並び順はこの並び順)
const consoleViewDefinitions: ConsoleViewDefinition[] = [
  bingoConsoleView,
  amidakujiView,
  userRaceView,
  oshikuraChainView,
  wordAlchemyView,
]

// レイアウト
const privateLayoutLoaders = {
  lifeHourglass: () => import('@product/layout/2026-Q4/LifeHourglass/LifeHourglass.vue'),
  liverBingo: () => import('@product/layout/2026-Q4/LiverBingo/LiverBingo.vue'),
  sesupinTest: () => import('@product/layout/common/SesupinTest/SesupinTest.vue'),
} satisfies Partial<Record<NonNullable<UiLayoutType>, UiLoader>>

export const registerAllPrivate = () => {
  registerAll()
  registerAllConsoleViews()

  addMessages(privateMessages)
  registerUiLayoutMap(privateUiLayoutMap)
  registerUiDefinitions(uiDefinitions)
  registerGameScriptDefinitions(gameScriptDefinitions)
  registerConsoleViewDefinitions(consoleViewDefinitions)

  registerLayout(privateLayoutLoaders)
}
