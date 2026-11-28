// products/src/types/generator/scripts/BotMessageSlotMap.ts
import type { UiKind } from '@/types/OmikujiData'
import type { SlotMeta, UiMessageSpec } from '@/types/generator/scripts/BotMessageSlotMap'

export const LiveClockSlotMap = {
  message: { slot: 'slot0' },
} as const satisfies Record<string, SlotMeta>
export type LiveClockSlotKey = keyof typeof LiveClockSlotMap

export const SnipeTimerSlotMap = {
  targetAt: { slot: 'slot0' },
} as const satisfies Record<string, SlotMeta>
export type SnipeTimerSlotKey = keyof typeof SnipeTimerSlotMap

export const FlashBannerSlotMap = {
  defaultMessage: { slot: 'slot0' },
} as const satisfies Record<string, SlotMeta>
export type FlashBannerSlotKey = keyof typeof FlashBannerSlotMap

export const LuckyDrawSlotMap = {
  action: { slot: 'slot0' },
  count: { slot: 'slot1' },
} as const satisfies Record<string, SlotMeta>
export type LuckyDrawSlotKey = keyof typeof LuckyDrawSlotMap

export const privateUiMessageSpecs: Partial<Record<UiKind, UiMessageSpec>> = {
  cookieCounter: { bubble: false, slots: {} },
  deadAir: { bubble: false, slots: {} },
  flightSeat: { bubble: 'comment', slots: {} },
  flashBanner: { bubble: 'comment', slots: FlashBannerSlotMap },
  labelMaker: { bubble: false, slots: {} },
  lifeHourglass: { bubble: false, slots: {} },
  liveClock: { bubble: 'comment', slots: LiveClockSlotMap },
  liverBingo: { bubble: false, slots: {} },
  luckyDraw: { bubble: false, slots: LuckyDrawSlotMap },
  snipeTimer: { bubble: false, slots: SnipeTimerSlotMap },
  toastWidgets: { bubble: 'comment', slots: {} },
  userBoard: { bubble: false, slots: {} },
  userComment: { bubble: 'comment', slots: {} },
}
