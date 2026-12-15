// products/src/games/scripts/game/DwarfBomb/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  result: '{user}は🐰{day}匹と鉱山へ{items}{goldText}{win}{payout}枚獲得!',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
  noItems: '。',
  total: '合計',
} as const

export type MessageKey = keyof typeof ja

export const dwarfBombMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    result: '{user} went to the mine with 🐰{day} rabbits! {items}{goldText} {win}{payout} coins won!',
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
    noItems: '',
    total: 'Total ',
  },
  ko: {
    result: '{user}님은 🐰{day}마리와 광산으로! {items}{goldText} {win}{payout}코인 획득!',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
    noItems: '',
    total: '총 ',
  },
}

export const msg = defineGameMessages(dwarfBombMessages)
