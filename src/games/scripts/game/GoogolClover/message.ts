// products/src/games/scripts/game/GoogolClover/message.ts
import type { GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { CURRENCY_SYMBOL } from './logic/config'
import { splitFunds } from './logic/format'
import type { TurnResult } from './logic/types'
import { msg } from './messages'

/** 資金の表示。桁が大きいときの言い回しは言語ごとに messages.ts で持つ */
function formatFunds(locale: GameLocaleType, funds: number, exp: number): string {
  const { base, exp: power } = splitFunds(funds, exp)
  return power === null ? base : msg(locale, 'funds.power', { base, exp: power })
}

/** 1回分の結果から、配信に出すメッセージを作る(文言の組み立てはここだけ) */
export function buildMessage(locale: GameLocaleType, user: string, turn: TurnResult): string {
  const multipliers = turn.multipliers.join('×')

  if (turn.kind === 'failure') return msg(locale, 'failure', { user, multipliers })

  return msg(locale, 'success', {
    user,
    multipliers,
    funds: formatFunds(locale, turn.state.funds, turn.state.exp),
    currency: CURRENCY_SYMBOL,
  })
}
