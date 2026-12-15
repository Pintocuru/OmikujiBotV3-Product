// products/src/games/scripts/game/DwarfBomb/game/dwarfUtils.ts
import { DEFAULT_GAME_LOCALE, GameLocaleType } from '@/types/OmikujiData/common/SettingsSchema'
import { msg } from '../messages'
import { Dwarf, GAME_CONFIG } from './gameConfigs'

export function createDwarfs(mode: string): Dwarf[] {
  const dwarfs = Array(GAME_CONFIG.DWARF_COUNT)
    .fill(null)
    .map(() => ({
      gold: 0,
      redChest: 0,
      hasRed: false,
      hasDynamite: false,
    }))

  if (mode === 'pickaxe') {
    dwarfs[0].hasRed = true
  } else if (mode === 'tnt') {
    dwarfs[0].hasDynamite = true
  } else if (mode === 'pickaxeTnt') {
    dwarfs[0].hasRed = true
    dwarfs[0].hasDynamite = true
  }

  return dwarfs
}

export function getTotalGold(dwarfs: Dwarf[]): number {
  return dwarfs.reduce((sum, d) => sum + d.gold + d.redChest, 0)
}

function resolveWinType(locale: GameLocaleType, payout: number): string {
  const entry = GAME_CONFIG.WIN_THRESHOLDS.find(([threshold]) => payout >= threshold)
  if (!entry) return msg(locale, 'win.total')
  const val = entry[1]
  if (val === '👑JACKPOT👑 上限の') return msg(locale, 'win.jackpot')
  if (val === '🎯大当り🎯') return msg(locale, 'win.big')
  if (val === '✌あたり✌') return msg(locale, 'win.hit')
  return val
}

export function createMessage(
  user: string,
  day: number,
  dwarfs: Dwarf[],
  items: string,
  payout: number,
  locale: GameLocaleType = DEFAULT_GAME_LOCALE
): string {
  const winType = resolveWinType(locale, payout)
  const goldText = dwarfs.map((d, i) => (i === 2 ? `${d.gold + d.redChest}!` : `${d.gold + d.redChest}/`)).join('')

  return msg(locale, 'result', {
    user,
    day,
    items: items || '。',
    goldText,
    winType,
    payout,
  })
}
