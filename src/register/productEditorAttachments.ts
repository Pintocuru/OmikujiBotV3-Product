// products/src/register/productEditorAttachments.ts
// Product 固有 UI のエディター添付(kind → editor)を、共有側の添付表に登録する。
// このモジュールは、エディター側の入口(package の editor.ts / register.test.ts / registerAllPrivate)から
// import する。配信画面(main.ts)の配布ビルドからは import しない
// (エディターのコードが OBS 配布物に同梱されるため)
import { registerUiEditorAttachment } from '@/register/editor/uiEditorAttachments'
import { babaCardUi } from '@product/ui/game/BabaCard/definition'
import { quizChoiceUi } from '@product/ui/user/QuizChoice/definition'
import { deadAirUi } from '@product/ui/game/DeadAir/definition'
import { eternalDoorUi } from '@product/ui/game/EternalDoor/definition'
import { flashBannerUi } from '@product/ui/bot/FlashBanner/definition'
import { flightSeatUi } from '@product/ui/user/FlightSeat/definition'
import { labelMakerUi } from '@product/ui/user/LabelMaker/definition'
import { campFestaUi } from '@product/ui/user/CampFesta/definition'
import { promptCardUi } from '@product/ui/bot/PromptCard/definition'
import { lifeHourglassUi } from '@product/ui/counter/LifeHourglass/definition'
import { liveClockUi } from '@product/ui/bot/LiveClock/definition'
import { liverBingoUi } from '@product/ui/game/LiverBingo/definition'
import { amidakujiUiUi } from '@product/ui/user/AmidakujiUi/definition'
import { snipeTimerUi } from '@product/ui/counter/SnipeTimer/definition'

// Product 固有 UI のエディターを、UI 定義から添付表に登録する
const productUis = [
  babaCardUi,
  deadAirUi,
  quizChoiceUi,
  eternalDoorUi,
  flashBannerUi,
  flightSeatUi,
  labelMakerUi,
  campFestaUi,
  promptCardUi,
  lifeHourglassUi,
  liveClockUi,
  liverBingoUi,
  amidakujiUiUi,
  snipeTimerUi,
]

for (const ui of productUis) registerUiEditorAttachment(ui.kind, ui.editor)
