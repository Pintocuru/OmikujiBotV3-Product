// products/src/maps/OmikujiData/ui/UiKindMap.ts
import type { UiKind } from '@/types/OmikujiData'
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

export const privateUiKindIcons: Partial<Record<UiKind, LucideIconName>> = {
  cookieCounter: 'Hash',
  deadAir: 'Bomb',
  flightSeat: 'Armchair',
  flashBanner: 'Megaphone',
  labelMaker: 'Tags',
  lifeHourglass: 'Hourglass',
  liveClock: 'Clock',
  liverBingo: 'LayoutGrid',
  luckyDraw: 'Gift',
  snipeTimer: 'Timer',
  toastWidgets: 'Bell',
  userBoard: 'Users',
  userComment: 'MessagesSquare',
}
