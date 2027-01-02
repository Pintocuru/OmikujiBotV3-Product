// products/src/register/devManifest.ts
// 開発用「全部入り」の定義(registerAllPrivate が使う)。配布パッケージは import しない
// エディター定義は manifest から導出される(productEditorAttachments が Product 固有 UI を添付表に登録する)
import { defineManifest } from '@/register/manifest/defineManifest'
import { defineLayout, type LayoutDefinition } from '@/register/define/defineLayout'
import type { GameScriptDefinition } from '@/register/define/defineGameScript'
import type { ConsoleViewDefinition } from '@/register/define/defineConsoleView'
import { coreManifest, coreConsoleViews } from '@/register/manifest/coreManifest'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { userCommentProductLayout, userCommentProductRuntime } from '@product/layout/common/userCommentVariant'
import { gameRankingProductLayout, gameRankingProductRuntime } from '@product/layout/common/gameRankingVariant'
import { commentBubbleProductLayout, commentBubbleProductRuntime } from '@product/layout/common/commentBubbleVariant'
import { kujibikiPanelProductLayout, kujibikiPanelProductRuntime } from '@product/layout/common/kujibikiPanelVariant'
import { greedyChocolateLayout } from '@product/layout/common/greedyChocolate.layout'
import { lifeHourglassLayout } from '@product/layout/2026-Q4/lifeHourglass.layout'
import { liverBingoLayout } from '@product/layout/2026-Q4/liverBingo.layout'
import { eternalDoorLayout } from '@product/layout/2026-Q4/eternalDoor.layout'
import { sesupinSpikiLayout } from '@product/layout/2026-Q4/sesupinSpiki.layout'
import { babaCardLayout } from '@product/layout/2026-Q4/babaCard.layout'
import { quizChoiceUi } from '@product/ui/user/QuizChoice/definition'
import { deadAirUi } from '@product/ui/game/DeadAir/definition'
import { eternalDoorRuntime } from '@product/ui/game/EternalDoor/definition'
import { flashBannerUi } from '@product/ui/bot/FlashBanner/definition'
import { flightSeatUi } from '@product/ui/user/FlightSeat/definition'
import { labelMakerUi } from '@product/ui/user/LabelMaker/definition'
import { campFestaUi } from '@product/ui/user/CampFesta/definition'
import { promptCardUi } from '@product/ui/bot/PromptCard/definition'
import { santaHandsLayout } from '@product/layout/2026-Q4/santaHands.layout'
import { ratingCheckLayout } from '@product/layout/2026-Q4/ratingCheck.layout'
import { lifeHourglassRuntime } from '@product/ui/counter/LifeHourglass/definition'
import { liveClockUi } from '@product/ui/bot/LiveClock/definition'
import { liverBingoRuntime } from '@product/ui/game/LiverBingo/definition'
import { amidakujiUiUi } from '@product/ui/user/AmidakujiUi/definition'
import { snipeTimerUi } from '@product/ui/counter/SnipeTimer/definition'
import { userBoardProductRuntime, userBoardProductLayout } from '@product/layout/common/userBoardVariant'
import { bomberSpinGame } from '@product/games/scripts/game/BomberSpin/definition'
import { dwarfBombGame } from '@product/games/scripts/game/DwarfBomb/definition'
import { multiplyBonanzaGame } from '@product/games/scripts/game/MultiplyBonanza/definition'
import { googolCloverGame } from '@product/games/scripts/game/GoogolClover/definition'
import { hugEmAllGame } from '@product/games/scripts/game/HugEmAll/definition'
import { fortuneRankingGame } from '@product/games/scripts/tool/FortuneRanking/definition'
import { snipeTimerGame } from '@product/games/scripts/tool/SnipeTimer/definition'
import { bingoConsoleView } from '@product/console/control/BingoConsole/definition'
import { amidakujiView } from '@product/console/control/Amidakuji/definition'
import { deadAirView } from '@product/console/control/DeadAir/definition'
import { contestRankView } from '@product/console/control/ContestRank/definition'
import { oshikuraChainView } from '@product/console/game/OshikuraChain/definition'
import { wordAlchemyView } from '@product/console/game/WordAlchemy/definition'
import { tagRogueView } from '@product/console/game/TagRogue/definition'
import { rollPlayView } from '@product/console/game/RollPlay/definition'
import { soundTestView } from '@product/console/control/SoundTest/definition'
import { reactionRescueView } from '@product/console/game/ReactionRescue/definition'
import { cookieCounterProductLayout, cookieCounterProductRuntime } from '@product/layout/common/cookieCounterVariant'

/** Product のレイアウト定義に、配置ディレクトリ由来のカテゴリを付与する */
const withLayoutCategory = <K extends string>(layout: LayoutDefinition<K>, category: string): LayoutDefinition<K> => ({
  ...layout,
  category,
})

// 全 UI を並べるだけの開発用レイアウト(Vue は自由に差し替えてよい)
// 同じ UI は、他のレイアウトと同じ定義オブジェクトを使う(別オブジェクトだと登録時に例外になる)
const sesupinTestLayout = defineLayout({
  key: 'sesupinTest',
  category: 'common',
  loader: () => import('@product/layout/common/SesupinTest.vue'),
  uis: [
    characterStageRuntime,
    commentBubbleProductRuntime,
    cookieCounterProductRuntime,
    deadAirUi,
    eternalDoorRuntime,
    flightSeatUi,
    flashBannerUi,
    gameRankingProductRuntime,
    kujibikiPanelProductRuntime,
    labelMakerUi,
    campFestaUi,
    promptCardUi,
    quizChoiceUi,
    lifeHourglassRuntime,
    liveClockUi,
    liverBingoRuntime,
    amidakujiUiUi,
    snipeTimerUi,
    userBoardProductRuntime,
    userCommentProductRuntime,
  ],
})

const privateGames: GameScriptDefinition[] = [
  bomberSpinGame,
  dwarfBombGame,
  multiplyBonanzaGame,
  googolCloverGame,
  hugEmAllGame,
  fortuneRankingGame,
  snipeTimerGame,
]

export const devManifest = defineManifest({
  layouts: [
    withLayoutCategory(commentBubbleProductLayout, 'common'),
    withLayoutCategory(gameRankingProductLayout, 'common'),
    withLayoutCategory(kujibikiPanelProductLayout, 'common'),
    withLayoutCategory(lifeHourglassLayout, '2026-Q4'),
    withLayoutCategory(liverBingoLayout, '2026-Q4'),
    withLayoutCategory(eternalDoorLayout, '2026-Q4'),
    withLayoutCategory(sesupinSpikiLayout, '2026-Q4'),
    withLayoutCategory(santaHandsLayout, '2026-Q4'),
    withLayoutCategory(ratingCheckLayout, '2026-Q4'),
    withLayoutCategory(greedyChocolateLayout, 'common'),
    withLayoutCategory(cookieCounterProductLayout, 'common'),
    withLayoutCategory(userBoardProductLayout, 'common'),
    withLayoutCategory(userCommentProductLayout, 'common'),
    withLayoutCategory(babaCardLayout, '2026-Q4'),
    sesupinTestLayout,
  ],
  games: [...(coreManifest.games ?? []), ...privateGames],
  componentSets: {
    ...coreManifest.componentSets,
    commentBubble: ['bubble', 'mini', 'messageBoard', 'toast'],
    kujibikiPanel: ['standard', 'fortune', 'special'],
    gameRanking: ['standard', 'grid'],
    cookieCounter: ['standard', 'cookie', 'mini'],
    deadAir: ['standard'],
    flashBanner: ['standard'],
    flightSeat: ['standard'],
    labelMaker: ['standard'],
    campFesta: ['standard', 'season'],
    promptCard: ['standard', 'season', 'slot'],
    quizChoice: ['standard', 'motif'],
    lifeHourglass: ['standard'],
    liveClock: ['standard'],
    amidakujiUi: ['standard'],
    snipeTimer: ['standard'],
    userBoard: ['standard', 'teams', 'battle', 'motif'],
    userComment: ['standard', 'rpgWindow'],
  },
})

/** コンソール画面。タブの並び順は、この配列の並び順(本体 → Product) */
export const devConsoleViews: readonly ConsoleViewDefinition[] = [
  ...coreConsoleViews,
  bingoConsoleView,
  amidakujiView,
  deadAirView,
  contestRankView, // ランク&クイズ
  oshikuraChainView, // おしくらチェイン
  wordAlchemyView, // wordAlchemy
  tagRogueView,
  rollPlayView,
  reactionRescueView,
  // 開発専用(配布パッケージには入れない)
  soundTestView,
]
