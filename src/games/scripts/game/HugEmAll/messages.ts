// products/src/games/scripts/game/HugEmAll/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  result: '{user}のダンジョン攻略! {stages}! {win}合計{payout}枚獲得!',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
} as const

export type MessageKey = keyof typeof ja

export const hugEmAllMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    result: "{user}'s dungeon run! {stages}! {win}Total {payout} coins won!",
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
  },
  ko: {
    result: '{user}님의 던전 공략! {stages}! {win}총 {payout}코인 획득!',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
  },
}

export const msg = defineGameMessages(hugEmAllMessages)
