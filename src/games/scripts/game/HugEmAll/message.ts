// products/src/games/scripts/game/HugEmAll/message.ts
import type { GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { findWinTier, winBanner } from '@/games/shared/winTier'
import { WIN_THRESHOLDS, type GameResult } from './logic/config'
import { msg } from './messages'

/** ゲーム結果から、配信に出すメッセージを作る(文言の組み立てはここだけ) */
export function buildMessage(locale: GameLocaleType, user: string, result: GameResult): string {
  return msg(locale, 'result', {
    user,
    stages: result.ways.join('/'),
    win: winBanner(findWinTier(result.payout, WIN_THRESHOLDS)),
    payout: result.payout,
  })
}
