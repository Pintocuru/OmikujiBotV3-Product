// products/src/register/registerPrivate.ts
import { registerAll } from '@/register/registerAll'
import { registerAllConsoleViews } from '@/register/registerConsoleViews'
import { registerConsoleView, type ConsoleViewLoader } from '@/console/consoleRegistry'
import { registerConsoleViewMetadata } from '@/console/maps/ConsoleViewMap'
import { registerGameScript, type GameScriptLoader } from '@/games/gameScriptRegistry'
import { registerGameScriptMetas } from '@/games/gameScriptMeta'
import { registerGameScriptMetadata } from '@/maps/games/GameScriptMap'
import { registerLayout, type UiLoader } from '@/ui/uiRegistry'
import { registerUiLayoutMap } from '@/ui/uiLayoutMap'
import type { GameScriptKey, UiLayoutType } from '@/types/OmikujiData'
import { addMessages } from '@/i18n/editorI18n'
import { registerUiDefinitions, type UiDefinition } from '@product/register/defineUi'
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
import { privateConsoleViewMap } from '@product/console/maps/ConsoleViewMap'
import { privateGameIcons, privateGameLinks } from '@product/maps/games/GameScriptMap'
import { privateGameScriptMetas } from '@product/games/gameScriptMeta'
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

// レイアウト
const privateLayoutLoaders = {
  lifeHourglass: () => import('@product/layout/2026-Q4/LifeHourglass/LifeHourglass.vue'),
  liverBingo: () => import('@product/layout/2026-Q4/LiverBingo/LiverBingo.vue'),
  sesupinTest: () => import('@product/layout/common/SesupinTest/SesupinTest.vue'),
} satisfies Partial<Record<NonNullable<UiLayoutType>, UiLoader>>

const privateGameScripts = {
  BomberSpin: () => import('@product/games/scripts/game/BomberSpin/execute'),
  DwarfBomb: () => import('@product/games/scripts/game/DwarfBomb/execute'),
  MultiplyBonanza: () => import('@product/games/scripts/game/MultiplyBonanza/execute'),
  GoogolClover: () => import('@product/games/scripts/game/GoogolClover/execute'),
  HugEmAll: () => import('@product/games/scripts/game/HugEmAll/execute'),
  FortuneRanking: () => import('@product/games/scripts/tool/FortuneRanking/execute'),
  SnipeTimer: () => import('@product/games/scripts/tool/SnipeTimer/execute'),
} satisfies Partial<Record<GameScriptKey, GameScriptLoader>>

const privateConsoleViews = {
  bingoConsole: () => import('@product/console/control/BingoConsole/BingoConsole.vue'),
  amidakuji: () => import('@product/console/control/Amidakuji/Amidakuji.vue'),
  userRace: () => import('@product/console/game/UserRace/UserRace.vue'),
  oshikuraChain: () => import('@product/console/game/OshikuraChain/OshikuraChain.vue'),
  wordAlchemy: () => import('@product/console/game/WordAlchemy/WordAlchemy.vue'),
} satisfies Partial<Record<string, ConsoleViewLoader>>

export const registerAllPrivate = () => {
  registerAll()
  registerAllConsoleViews()

  addMessages(privateMessages)
  registerGameScriptMetadata(privateGameIcons, privateGameLinks)
  registerGameScriptMetas(privateGameScriptMetas)
  registerConsoleViewMetadata(privateConsoleViewMap)
  registerUiLayoutMap(privateUiLayoutMap)
  registerUiDefinitions(uiDefinitions)

  registerLayout(privateLayoutLoaders)
  registerGameScript(privateGameScripts)
  registerConsoleView(privateConsoleViews)
}
