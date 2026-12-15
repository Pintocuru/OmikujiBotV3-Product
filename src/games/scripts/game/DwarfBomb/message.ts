// products/src/games/scripts/game/DwarfBomb/message.ts
import type { GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { findWinTier, winBanner } from '@/games/shared/winTier'
import { GAME_CONFIG } from './logic/config'
import type { GameResult } from './logic/types'
import { msg } from './messages'

/** ゲーム結果から、配信に出すメッセージを作る(文言の組み立てはここだけ) */
export function buildMessage(locale: GameLocaleType, user: string, result: GameResult): string {
  const tier = findWinTier(result.payout, GAME_CONFIG.WIN_THRESHOLDS)

  return msg(locale, 'result', {
    user,
    day: result.day,
    items: result.items || msg(locale, 'noItems'),
    goldText: result.dwarfs.map((d) => d.gold + d.redChest).join('/') + '!',
    win: tier ? winBanner(tier) : msg(locale, 'total'),
    payout: result.payout,
  })
}
