// products/src/games/scripts/game/MultiplyBonanza/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  lose: '{user}の桜吹雪スピン!残念、配当0でした。',
  win: '{user}の{boost}{symbol}{name}スピン!{basePayout}配当、{waysStr}={totalLines}通り。{winMessage}{payout}枚獲得!',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
  'win.max': '🌟MAX WIN🌟 上限の',
  'win.big': '🎯大当り🎯',
  'win.hit': '✌あたり✌',
  'symbol.0': '雨',
  'symbol.1': '月',
  'symbol.2': '竹',
  'symbol.3': '波',
  'symbol.4': '桜',
  'symbol.5': '星',
} as const

export type MessageKey = keyof typeof ja

export const multiplyBonanzaMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    lose: "{user}'s Sakura Blizzard spin! Too bad, 0 payout.",
    win: "{user}'s {boost}{symbol}{name} spin! {basePayout} payout, {waysStr}={totalLines} ways. {winMessage}{payout} coins won!",
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
    'win.max': '🌟MAX WIN🌟 Max ',
    'win.big': '🎯BIG WIN🎯 ',
    'win.hit': '✌WIN✌ ',
    'symbol.0': 'Rain',
    'symbol.1': 'Moon',
    'symbol.2': 'Bamboo',
    'symbol.3': 'Wave',
    'symbol.4': 'Sakura',
    'symbol.5': 'Star',
  },
  ko: {
    lose: '{user}님의 벚꽃 눈보라 스핀! 아쉽게도 배당 0입니다.',
    win: '{user}님의 {boost}{symbol}{name} 스핀! {basePayout} 배당, {waysStr}={totalLines}라인. {winMessage}{payout}코인 획득!',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
    'win.max': '🌟MAX WIN🌟 최대 ',
    'win.big': '🎯대박🎯 ',
    'win.hit': '✌당첨✌ ',
    'symbol.0': '비',
    'symbol.1': '달',
    'symbol.2': '대나무',
    'symbol.3': '파도',
    'symbol.4': '벚꽃',
    'symbol.5': '별',
  },
}

export const msg = defineGameMessages(multiplyBonanzaMessages)
