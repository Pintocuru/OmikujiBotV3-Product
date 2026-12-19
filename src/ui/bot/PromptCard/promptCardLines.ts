// products/src/ui/bot/PromptCard/promptCardLines.ts
import { PromptCardSlotKeys } from '@product/types/generator/scripts/BotMessageSlotMap'
import type { BotMessageSlotsType } from '@product/types/generator'

/**
 * 投稿の slots line1〜line8 を配列にする(未指定は空文字)。
 * slots がすべて空のときは、本文(message)を1行目として使う。
 * 本番(PromptCard)とエディターのプレビューで共用する。
 */
export const buildPromptCardLines = (slots: BotMessageSlotsType | null | undefined, message = ''): string[] => {
  const values = PromptCardSlotKeys.map((key) => {
    const value = slots?.[key]
    return value === undefined || value === null ? '' : String(value)
  })
  if (values.every((v) => !v)) values[0] = message
  return values
}
