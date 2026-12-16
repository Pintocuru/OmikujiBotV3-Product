// products/src/games/scripts/game/MultiplyBonanza/meta.ts
import type { GameOutputVariable, GameScriptMeta } from '@/games/types'
import { bonanzaModes } from './params'

export const OUTPUT_PAYOUT: GameOutputVariable = { name: 'multiplybonanza_payout', perUser: true }

export const OUTPUT_SYMBOL: GameOutputVariable = { name: 'multiplybonanza_symbol', perUser: true, valueType: 'string' }

export const OUTPUT_MESSAGE: GameOutputVariable = {
  name: 'multiplybonanza_message',
  perUser: true,
  valueType: 'string',
}

export const multiplyBonanzaMeta: GameScriptMeta = {
  inputs: [{ key: 'mode', type: 'enum', options: bonanzaModes, default: '' }],
  outputs: [OUTPUT_PAYOUT, OUTPUT_SYMBOL, OUTPUT_MESSAGE],
}
