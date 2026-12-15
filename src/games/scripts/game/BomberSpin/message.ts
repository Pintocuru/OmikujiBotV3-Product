// products/src/games/scripts/game/BomberSpin/message.ts
import type { GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { findWinTier, winBanner } from '@/games/shared/winTier'
import { SLOT_CONFIG } from './logic/config'
import type { GameResult } from './logic/game'
import { msg } from './messages'

/** ゲーム結果から、配信に出すメッセージを作る(文言の組み立てはここだけ) */
export function buildMessage(locale: GameLocaleType, user: string, result: GameResult): string {
  return msg(locale, 'result', {
    user,
    symbol: msg(locale, `symbol.${result.symbol.key}`),
    payoutText: result.payouts.join('/') + '!',
    win: winBanner(findWinTier(result.total, SLOT_CONFIG.winThresholds)),
    total: result.total,
  })
}
