// products/src/games/scripts/game/BomberSpin/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  result: '{user}の{symbol}スピン!{payoutText}{winMessage}合計{total}枚獲得!',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
  'win.big': '🎯大当り🎯',
  'win.hit': '✌あたり✌',
  'symbol.cherry': 'チェリー',
  'symbol.orange': 'オレンジ',
  'symbol.plum': 'ぶどう',
  'symbol.melon': 'スイカ',
  'symbol.bell': 'ベル',
  'symbol.hat': 'ハット',
  'symbol.coin': 'コイン',
  'symbol.diamond': 'ダイヤモンド',
} as const

export type MessageKey = keyof typeof ja

export const bomberSpinMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    result: "{user}'s {symbol} spin! {payoutText}{winMessage} Total {total} coins won!",
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
    'win.big': '🎯BIG WIN🎯',
    'win.hit': '✌WIN✌',
    'symbol.cherry': 'Cherry',
    'symbol.orange': 'Orange',
    'symbol.plum': 'Plum',
    'symbol.melon': 'Melon',
    'symbol.bell': 'Bell',
    'symbol.hat': 'Hat',
    'symbol.coin': 'Coin',
    'symbol.diamond': 'Diamond',
  },
  ko: {
    result: '{user}님의 {symbol} 스핀! {payoutText}{winMessage} 총 {total}코인 획득!',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
    'win.big': '🎯대박🎯',
    'win.hit': '✌당첨✌',
    'symbol.cherry': '체리',
    'symbol.orange': '오렌지',
    'symbol.plum': '포도',
    'symbol.melon': '수박',
    'symbol.bell': '벨',
    'symbol.hat': '모자',
    'symbol.coin': '코인',
    'symbol.diamond': '다이아몬드',
  },
}

export const msg = defineGameMessages(bomberSpinMessages)
