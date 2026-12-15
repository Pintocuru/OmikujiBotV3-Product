// products/src/games/scripts/game/DwarfBomb/logic/dwarfs.ts
import type { DwarfMode } from '../params'
import { GAME_CONFIG } from './config'
import type { Dwarf } from './types'

export function createDwarfs(mode: DwarfMode): Dwarf[] {
  const dwarfs: Dwarf[] = Array.from({ length: GAME_CONFIG.DWARF_COUNT }, () => ({
    gold: 0,
    redChest: 0,
    hasRed: false,
    hasDynamite: false,
  }))

  // 最初のドワーフだけが開始時のアイテムを持つ
  if (mode === 'pickaxe' || mode === 'both') dwarfs[0].hasRed = true
  if (mode === 'tnt' || mode === 'both') dwarfs[0].hasDynamite = true

  return dwarfs
}

export function getTotalGold(dwarfs: Dwarf[]): number {
  return dwarfs.reduce((sum, d) => sum + d.gold + d.redChest, 0)
}
