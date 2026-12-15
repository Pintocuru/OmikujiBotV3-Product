// products/src/games/scripts/game/MultiplyBonanza/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  lose: '{user}の桜吹雪スピン!残念、配当0でした。',
  win: '{user}の{boost}{symbol}{name}スピン!{basePayout}配当、{waysStr}={totalLines}通り。{win}{payout}枚獲得!',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
  'symbol.rain': '雨',
  'symbol.moon': '月',
  'symbol.bamboo': '竹',
  'symbol.wave': '波',
  'symbol.sakura': '桜',
  'symbol.star': '星',
} as const

export type MessageKey = keyof typeof ja

export const multiplyBonanzaMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    lose: "{user}'s Sakura Blizzard spin! Too bad, 0 payout.",
    win: "{user}'s {boost}{symbol}{name} spin! {basePayout} payout, {waysStr}={totalLines} ways. {win}{payout} coins won!",
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
    'symbol.rain': 'Rain',
    'symbol.moon': 'Moon',
    'symbol.bamboo': 'Bamboo',
    'symbol.wave': 'Wave',
    'symbol.sakura': 'Sakura',
    'symbol.star': 'Star',
  },
  ko: {
    lose: '{user}님의 벚꽃 눈보라 스핀! 아쉽게도 배당 0입니다.',
    win: '{user}님의 {boost}{symbol}{name} 스핀! {basePayout} 배당, {waysStr}={totalLines}라인. {win}{payout}코인 획득!',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
    'symbol.rain': '비',
    'symbol.moon': '달',
    'symbol.bamboo': '대나무',
    'symbol.wave': '파도',
    'symbol.sakura': '벚꽃',
    'symbol.star': '별',
  },
}

export const msg = defineGameMessages(multiplyBonanzaMessages)
