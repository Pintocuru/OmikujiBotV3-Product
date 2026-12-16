// products/src/games/scripts/game/GoogolClover/meta.ts
import type { GameOutputVariable, GameScriptMeta } from '@/games/types'

export const OUTPUT_SCORE: GameOutputVariable = { name: 'googolclover_score', perUser: true }

// シナリオの gameRanking 宛て message step へ渡す値
export const OUTPUT_SYMBOL: GameOutputVariable = { name: 'googolclover_symbol', perUser: true, valueType: 'string' } // 成功回数 (#3)
export const OUTPUT_SCORE_TEXT: GameOutputVariable = {
  name: 'googolclover_scoreText',
  perUser: true,
  valueType: 'string',
} // 表示用の得点
// googolclover_score は数値の上限(999,999,999)で止まるため、目標(10^100)に届いた結果も比べられるよう、上限なしの値を別に出す
export const OUTPUT_RANKING_SCORE: GameOutputVariable = {
  name: 'googolclover_rankingScore',
  perUser: true,
  valueType: 'string',
}

// パラメータはなし (手入力欄と、使える変数だけが表示される)
export const OUTPUT_MESSAGE: GameOutputVariable = { name: 'googolclover_message', perUser: true, valueType: 'string' }

export const googolCloverMeta: GameScriptMeta = {
  inputs: [],
  outputs: [OUTPUT_SCORE, OUTPUT_SYMBOL, OUTPUT_SCORE_TEXT, OUTPUT_RANKING_SCORE, OUTPUT_MESSAGE],
}
