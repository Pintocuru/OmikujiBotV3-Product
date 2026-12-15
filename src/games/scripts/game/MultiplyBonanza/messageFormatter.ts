// products/src/games/scripts/game/MultiplyBonanza/messageFormatter.ts
import { DEFAULT_GAME_LOCALE, GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { GAME_CONFIG, SYMBOLS, WIN_MESSAGES, GameResult } from './gameConfig'
import { msg, MessageKey } from './messages'

/**
 * メッセージ生成を管理するクラス
 */
export class MessageFormatter {
  /**
   * ゲーム結果からメッセージを生成する
   */
  createMessage(user: string, result: GameResult, locale: GameLocaleType = DEFAULT_GAME_LOCALE): string {
    if (result.payout === 0) {
      return msg(locale, 'lose', { user })
    }

    const symbol = SYMBOLS[result.symbolIdx]
    const waysStr = result.ways.join('×')
    const basePayout = this.getBasePayout(symbol, result.ways.length)
    const totalLines = this.calculateTotalLines(result.ways)
    const winMessage = this.getWinMessage(result.payout, locale)
    const symbolKey = `symbol.${result.symbolIdx}` as MessageKey
    const symbolName = msg(locale, symbolKey)

    return msg(locale, 'win', {
      user,
      boost: result.hasBoost ? '⚡️' : '',
      symbol: result.symbol,
      name: symbolName,
      basePayout,
      waysStr,
      totalLines,
      winMessage,
      payout: result.payout,
    })
  }

  /**
   * 基本配当を取得する
   */
  private getBasePayout(symbol: (typeof SYMBOLS)[number], waysLength: number): number {
    const payoutIdx = Math.min(waysLength - GAME_CONFIG.MIN_REELS_FOR_WIN, symbol.payouts.length - 1)
    return symbol.payouts[payoutIdx]
  }

  /**
   * 総ライン数を計算する
   */
  private calculateTotalLines(ways: number[]): number {
    return ways.reduce((total, lineCount) => total * lineCount, 1)
  }

  /**
   * 配当額に応じた勝利メッセージを取得する
   */
  private getWinMessage(payout: number, locale: GameLocaleType): string {
    const winMessageEntry = WIN_MESSAGES.find(([threshold]) => payout >= threshold)
    if (!winMessageEntry) return ''
    const raw = winMessageEntry[1]
    if (raw === '🌟MAX WIN🌟 上限の') return msg(locale, 'win.max')
    if (raw === '🎯大当り🎯') return msg(locale, 'win.big')
    if (raw === '✌あたり✌') return msg(locale, 'win.hit')
    return raw
  }
}
