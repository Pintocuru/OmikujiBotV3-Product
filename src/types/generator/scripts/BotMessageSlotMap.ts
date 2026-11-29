// products/src/types/generator/scripts/BotMessageSlotMap.ts
import type { SlotMeta } from '@/types/generator/scripts/BotMessageSlotMap'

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
