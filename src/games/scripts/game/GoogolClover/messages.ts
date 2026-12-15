// products/src/games/scripts/game/GoogolClover/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  success: '{user}はサイコロを振る! {multipliers}! {funds}{currency}獲得!',
  failure: '{user}はサイコロを振る! {multipliers}! {user}は奈落へと消えた。',
  'funds.power': '{base}の{exp}乗',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
} as const

export type MessageKey = keyof typeof ja

export const googolCloverMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    success: '{user} rolls the dice! {multipliers}! Gained {funds}{currency}!',
    failure: '{user} rolls the dice! {multipliers}! {user} vanished into the abyss.',
    'funds.power': '{base}×10^{exp}',
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
  },
  ko: {
    success: '{user}님이 주사위를 굴립니다! {multipliers}! {funds}{currency} 획득!',
    failure: '{user}님이 주사위를 굴립니다! {multipliers}! {user}님은 나락으로 사라졌습니다.',
    'funds.power': '{base}×10^{exp}',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
  },
}

export const msg = defineGameMessages(googolCloverMessages)
