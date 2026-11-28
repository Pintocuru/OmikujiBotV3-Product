// products/src/console/maps/ConsoleViewMap.ts
import type { ConsoleViewMeta } from '@/console/types'

export const privateConsoleViewMap: Record<string, ConsoleViewMeta> = {
  bingoConsole: { label: 'ビンゴ', icon: 'LayoutGrid', category: 'control', launch: 'embedded' },
  amidakuji: {
    label: 'あみだくじ',
    icon: 'Shuffle',
    category: 'control',
    launch: 'window',
    windowSize: { width: 960, height: 540 },
  },
  userRace: {
    label: 'ユーザーレース',
    icon: 'Trophy',
    category: 'game',
    launch: 'window',
    windowSize: { width: 960, height: 540 },
  },
  oshikuraChain: {
    label: 'おしくらチェイン',
    icon: 'Swords',
    category: 'game',
    launch: 'window',
    windowSize: { width: 704, height: 488 },
  },
  wordAlchemy: {
    label: '言葉の錬金術',
    icon: 'Sparkles',
    category: 'game',
    launch: 'window',
    windowSize: { width: 768, height: 552 },
  },
}
