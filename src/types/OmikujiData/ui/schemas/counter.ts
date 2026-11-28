// products/src/types/OmikujiData/ui/schemas/counter.ts
import { CookieCounterSchema, LifeHourglassSchema, SnipeTimerSchema } from '@product/types/ui/counter'

/** counter カテゴリの UI スキーマ */
export const counterUiSchemas = {
  cookieCounter: CookieCounterSchema,
  lifeHourglass: LifeHourglassSchema,
  snipeTimer: SnipeTimerSchema,
} as const
