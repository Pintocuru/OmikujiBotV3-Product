// products/src/register/registerPrivate.ts
import type { Component } from 'vue'
import { registerAll } from '@/register/registerAll'
import { registerAllConsoleViews } from '@/register/registerConsoleViews'
import { registerConsoleView, type ConsoleViewLoader } from '@/console/consoleRegistry'
import { registerConsoleViewMetadata } from '@/console/maps/ConsoleViewMap'
import { registerGameScript, type GameScriptLoader } from '@/games/gameScriptRegistry'
import { registerGameScriptMetas } from '@/games/gameScriptMeta'
import { registerGameScriptMetadata } from '@/maps/games/GameScriptMap'
import { registerUiEditor, type UiEditorDef } from '@/editor/ui/uiEditorRegistry'
import { registerLayout, registerUi, type UiLoader } from '@/ui/uiRegistry'
import { registerUiLayoutMap } from '@/ui/uiLayoutMap'
import { registerUiKindIcons } from '@/maps/OmikujiData/ui/UiKindMap'
import { registerUiMessageSpecs } from '@/types/generator/scripts/BotMessageSlotMap'
import type { GameScriptKey, UiKind, UiLayoutType } from '@/types/OmikujiData'
import { addMessages } from '@/i18n/editorI18n'
import { privateMessages } from '@product/i18n'
import { registerStandardDeadAirComponents } from '@product/ui/game/DeadAir/components/standard/register'
import { registerStandardClockComponents } from '@product/ui/bot/LiveClock/components/standard/register'
import { registerStandardFlashBannerComponents } from '@product/ui/bot/FlashBanner/components/standard/register'
import { registerStandardToastComponents } from '@product/ui/bot/ToastWidgets/components/standard/register'
import { registerStandardBoardComponents } from '@product/ui/user/UserBoard/components/standard/register'
import { registerStandardCookieComponents } from '@product/ui/counter/CookieCounter/components/standard/register'
import { registerCookieComponents as registerCookieSetComponents } from '@product/ui/counter/CookieCounter/components/cookie/register'
import { registerMiniCookieComponents } from '@product/ui/counter/CookieCounter/components/mini/register'
import { registerStandardLabelMakerComponents } from '@product/ui/user/LabelMaker/components/standard/register'
import { registerStandardLifeHourglassComponents } from '@product/ui/counter/LifeHourglass/components/standard/register'
import { registerStandardSnipeTimerComponents } from '@product/ui/counter/SnipeTimer/components/standard/register'
import { registerStandardFlightSeatComponents } from '@product/ui/user/FlightSeat/components/standard/register'
import { registerStandardLuckyDrawComponents } from '@product/ui/user/LuckyDraw/components/standard/register'
import { privateConsoleViewMap } from '@product/console/maps/ConsoleViewMap'
import { privateGameIcons, privateGameLinks } from '@product/maps/games/GameScriptMap'
import { privateGameScriptMetas } from '@product/games/gameScriptMeta'
import { privateUiKindIcons } from '@product/maps/OmikujiData/ui/UiKindMap'
import { privateUiLayoutMap } from '@product/ui/uiLayoutMap'
import { privateUiMessageSpecs } from '@product/types/generator/scripts/BotMessageSlotMap'

type UiEditorLoader = () => Promise<{ default: Component }>

const privateUiLoaders = {
  cookieCounter: () => import('@product/ui/counter/CookieCounter/CookieCounter.vue'),
  deadAir: () => import('@product/ui/game/DeadAir/DeadAir.vue'),
  flightSeat: () => import('@product/ui/user/FlightSeat/FlightSeat.vue'),
  flashBanner: () => import('@product/ui/bot/FlashBanner/FlashBanner.vue'),
  labelMaker: () => import('@product/ui/user/LabelMaker/LabelMaker.vue'),
  lifeHourglass: () => import('@product/ui/counter/LifeHourglass/LifeHourglass.vue'),
  liveClock: () => import('@product/ui/bot/LiveClock/LiveClock.vue'),
  liverBingo: () => import('@product/ui/game/LiverBingo/LiverBingo.vue'),
  luckyDraw: () => import('@product/ui/user/LuckyDraw/LuckyDraw.vue'),
  snipeTimer: () => import('@product/ui/counter/SnipeTimer/SnipeTimer.vue'),
  toastWidgets: () => import('@product/ui/bot/ToastWidgets/ToastWidgets.vue'),
  userBoard: () => import('@product/ui/user/UserBoard/UserBoard.vue'),
  userComment: () => import('@product/ui/comment/UserComment/UserComment.vue'),
} satisfies Partial<Record<UiKind, UiLoader>>

// レイアウト
const privateLayoutLoaders = {
  lifeHourglass: () => import('@product/layout/2026-Q4/LifeHourglass/LifeHourglass.vue'),
  liverBingo: () => import('@product/layout/2026-Q4/LiverBingo/LiverBingo.vue'),
  sesupinTest: () => import('@product/layout/common/SesupinTest/SesupinTest.vue'),
} satisfies Partial<Record<NonNullable<UiLayoutType>, UiLoader>>

// UI エディター
const privateUiEditors = {
  cookieCounter: () => import('@product/ui/counter/CookieCounter/editor/CookieCounterEditor.vue'),
  deadAir: () => import('@product/ui/game/DeadAir/editor/DeadAirEditor.vue'),
  flightSeat: () => import('@product/ui/user/FlightSeat/editor/FlightSeatEditor.vue'),
  flashBanner: {
    editor: () => import('@product/ui/bot/FlashBanner/editor/FlashBannerEditor.vue'),
    preview: () => import('@product/ui/bot/FlashBanner/editor/FlashBannerMessagePreview.vue'),
  },
  labelMaker: () => import('@product/ui/user/LabelMaker/editor/LabelMakerEditor.vue'),
  lifeHourglass: () => import('@product/ui/counter/LifeHourglass/editor/LifeHourglassEditor.vue'),
  liveClock: {
    editor: () => import('@product/ui/bot/LiveClock/editor/LiveClockEditor.vue'),
    preview: () => import('@product/ui/bot/LiveClock/editor/LiveClockMessagePreview.vue'),
  },
  liverBingo: () => import('@product/ui/game/LiverBingo/editor/LiverBingoEditor.vue'),
  luckyDraw: () => import('@product/ui/user/LuckyDraw/editor/LuckyDrawEditor.vue'),
  snipeTimer: () => import('@product/ui/counter/SnipeTimer/editor/SnipeTimerEditor.vue'),
  toastWidgets: {
    editor: () => import('@product/ui/bot/ToastWidgets/editor/ToastWidgetsEditor.vue'),
    preview: () => import('@product/ui/bot/ToastWidgets/editor/ToastWidgetsMessagePreview.vue'),
  },
  userBoard: () => import('@product/ui/user/UserBoard/editor/UserBoardEditor.vue'),
  userComment: () => import('@product/ui/comment/UserComment/editor/UserCommentEditor.vue'),
} satisfies Partial<Record<UiKind, UiEditorLoader | UiEditorDef>>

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
  registerUiKindIcons(privateUiKindIcons)
  registerGameScriptMetadata(privateGameIcons, privateGameLinks)
  registerGameScriptMetas(privateGameScriptMetas)
  registerConsoleViewMetadata(privateConsoleViewMap)
  registerUiLayoutMap(privateUiLayoutMap)
  registerUiMessageSpecs(privateUiMessageSpecs)

  registerLayout(privateLayoutLoaders)
  registerUi(privateUiLoaders)
  registerUiEditor(privateUiEditors)
  registerGameScript(privateGameScripts)
  registerConsoleView(privateConsoleViews)

  registerStandardDeadAirComponents()
  registerStandardClockComponents()
  registerStandardFlashBannerComponents()
  registerStandardToastComponents()
  registerStandardBoardComponents()
  registerStandardCookieComponents()
  registerCookieSetComponents()
  registerMiniCookieComponents()
  registerStandardLabelMakerComponents()
  registerStandardLifeHourglassComponents()
  registerStandardSnipeTimerComponents()
  registerStandardFlightSeatComponents()
  registerStandardLuckyDrawComponents()
}
