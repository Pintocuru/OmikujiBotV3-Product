// products/src/games/scripts/game/SodorunBattle/meta.ts
import type { GameScriptMeta } from '@/games/types'

export const sodorunBattleMeta: GameScriptMeta = {
  inputs: [],
  outputs: [{ name: 'sodorun_message', perUser: false, valueType: 'string', label: '戦闘ログ' }],
}
