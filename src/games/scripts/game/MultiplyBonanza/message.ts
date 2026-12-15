// products/src/games/scripts/game/MultiplyBonanza/message.ts
import type { GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { findWinTier, winBanner } from '@/games/shared/winTier'
import { WIN_THRESHOLDS } from './logic/config'
import type { GameResult } from './logic/types'
import { msg } from './messages'

/** ゲーム結果から、配信に出すメッセージを作る(文言の組み立てはここだけ) */
export function buildMessage(locale: GameLocaleType, user: string, result: GameResult): string {
  if (result.symbolKey === null) return msg(locale, 'lose', { user })

  return msg(locale, 'win', {
    user,
    boost: result.hasBoost ? '⚡️' : '',
    symbol: result.icons,
    name: msg(locale, `symbol.${result.symbolKey}`),
    basePayout: result.basePayout,
    waysStr: result.ways.join('×'),
    totalLines: result.ways.reduce((total, lineCount) => total * lineCount, 1),
    win: winBanner(findWinTier(result.payout, WIN_THRESHOLDS)),
    payout: result.payout,
  })
}
