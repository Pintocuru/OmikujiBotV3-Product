// products/src/games/scripts/game/DwarfBomb/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  result: '{user}は🐰{day}匹と鉱山へ{items}{goldText}{winType}{payout}枚獲得!',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
  'win.jackpot': '👑JACKPOT👑 上限の',
  'win.big': '🎯大当り🎯',
  'win.hit': '✌あたり✌',
  'win.total': '合計',
} as const

export type MessageKey = keyof typeof ja

export const dwarfBombMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    result: '{user} went to the mine with 🐰{day} rabbits! {items}{goldText}{winType}{payout} coins won!',
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
    'win.jackpot': '👑JACKPOT👑 Max ',
    'win.big': '🎯BIG WIN🎯 ',
    'win.hit': '✌WIN✌ ',
    'win.total': 'Total ',
  },
  ko: {
    result: '{user}님은 🐰{day}마리와 광산으로! {items}{goldText}{winType}{payout}코인 획득!',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
    'win.jackpot': '👑JACKPOT👑 최대 ',
    'win.big': '🎯대박🎯 ',
    'win.hit': '✌당첨✌ ',
    'win.total': '총 ',
  },
}

export const msg = defineGameMessages(dwarfBombMessages)
