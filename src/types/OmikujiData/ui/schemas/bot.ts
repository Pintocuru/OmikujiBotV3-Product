// products/src/types/OmikujiData/ui/schemas/bot.ts
import {
  FlashBannerSchema,
  LiveClockSchema,
  ToastWidgetsSchema,
} from '@product/types/ui'
import { CharacterStageSchema, CommentBubbleSchema, KujibikiPanelSchema } from '@/types/ui/bot'

/** bot カテゴリの UI スキーマ */
export const botUiSchemas = {
  characterStage: CharacterStageSchema,
  commentBubble: CommentBubbleSchema,
  flashBanner: FlashBannerSchema,
  kujibikiPanel: KujibikiPanelSchema,
  liveClock: LiveClockSchema,
  toastWidgets: ToastWidgetsSchema,
} as const
