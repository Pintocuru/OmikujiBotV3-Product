// products/src/maps/games/GameScriptMap.ts
import type { GameScriptKey } from '@/types/OmikujiData'
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

const DOCS = 'https://github.com/Pintocuru/OmikujiBot-Docs'
const MAIN = `${DOCS}/blob/main`
const RAW = `${DOCS}/raw/main`

export const privateGameIcons: Partial<Record<GameScriptKey, LucideIconName>> = {
  BomberSpin: 'Bomb',
  DwarfBomb: 'Rabbit',
  MultiplyBonanza: 'Flower2',
  GoogolClover: 'Clover',
  HugEmAll: 'Swords',
  FortuneRanking: 'Sparkles',
  SnipeTimer: 'Timer',
}

export const privateGameLinks: Partial<Record<GameScriptKey, { url: string; banner: string }>> = {
  BomberSpin: {
    url: `${MAIN}/2025-Q4/BomberSpin/BomberSpin.md`,
    banner: `${RAW}/2025-Q4/BomberSpin/BomberSpin.webp`,
  },
  DwarfBomb: {
    url: `${MAIN}/2025-Q4/BomberSpin/DwarfBomb.md`,
    banner: `${RAW}/2025-Q4/BomberSpin/BomberSpinDwarf.webp`,
  },
  MultiplyBonanza: {
    url: `${MAIN}/2025-Q4/BomberSpin/MultiplyBonanza.md`,
    banner: `${RAW}/2025-Q4/BomberSpin/BomberSpinSakura.webp`,
  },
  GoogolClover: {
    url: `${MAIN}/GoogolClover/GoogolClover.md`,
    banner: `${RAW}/GoogolClover/GoogolClover.webp`,
  },
  HugEmAll: { url: '', banner: '' },
  FortuneRanking: { url: '', banner: '' },
  SnipeTimer: { url: '', banner: '' },
}
