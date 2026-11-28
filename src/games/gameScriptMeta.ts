// products/src/games/gameScriptMeta.ts
import type { GameScriptKey } from '@/types/OmikujiData'
import type { GameScriptMeta } from '@/games/types'
import { bomberSpinMeta } from '@product/games/scripts/game/BomberSpin/meta'
import { dwarfBombMeta } from '@product/games/scripts/game/DwarfBomb/meta'
import { multiplyBonanzaMeta } from '@product/games/scripts/game/MultiplyBonanza/meta'
import { googolCloverMeta } from '@product/games/scripts/game/GoogolClover/meta'
import { hugEmAllMeta } from '@product/games/scripts/game/HugEmAll/meta'
import { fortuneRankingMeta } from '@product/games/scripts/tool/FortuneRanking/meta'
import { snipeTimerMeta } from '@product/games/scripts/tool/SnipeTimer/meta'

export const privateGameScriptMetas: Partial<Record<GameScriptKey, GameScriptMeta>> = {
  BomberSpin: bomberSpinMeta,
  DwarfBomb: dwarfBombMeta,
  MultiplyBonanza: multiplyBonanzaMeta,
  GoogolClover: googolCloverMeta,
  HugEmAll: hugEmAllMeta,
  FortuneRanking: fortuneRankingMeta,
  SnipeTimer: snipeTimerMeta,
}
