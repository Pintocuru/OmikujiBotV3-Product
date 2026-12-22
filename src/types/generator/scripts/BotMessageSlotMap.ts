// products/src/types/generator/scripts/BotMessageSlotMap.ts
// Product の UI が受け取る slots のキー名(本体の BotMessageSlotMap.ts と同じ形。表示名は i18n の uiSettings.slots.<UI名>.<キー>)

export const QuizChoiceSlotKeys = ['question', 'choice1', 'choice2', 'choice3', 'choice4', 'highlight'] as const
export type QuizChoiceSlotKey = (typeof QuizChoiceSlotKeys)[number]

export const LiveClockSlotKeys = ['caption', 'message'] as const
export type LiveClockSlotKey = (typeof LiveClockSlotKeys)[number]

export const SnipeTimerSlotKeys = ['targetAt'] as const
export type SnipeTimerSlotKey = (typeof SnipeTimerSlotKeys)[number]

export const FlashBannerSlotKeys = ['message', 'defaultMessage'] as const
export type FlashBannerSlotKey = (typeof FlashBannerSlotKeys)[number]

export const PromptCardSlotKeys = ['line1', 'line2', 'line3', 'line4', 'line5', 'line6', 'line7', 'line8'] as const
export type PromptCardSlotKey = (typeof PromptCardSlotKeys)[number]
