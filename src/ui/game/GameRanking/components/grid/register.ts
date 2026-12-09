// products/src/ui/game/GameRanking/components/grid/register.ts
import { registerGameRankingComponents, type GameRankingComponent } from '@/ui/game/GameRanking/GameRankingRegistry'

/**
 * GameRanking グリッドセット(アイコンを大きくしたカードを格子状に並べる)
 */
const gridComponents = {
  iconGrid: { labelKey: 'uiComponents.gameRanking.iconGrid.label', loader: () => import('./IconGrid.vue') },
} satisfies Record<string, GameRankingComponent>

export const registerGridRankingComponents = (select: ReadonlySet<string>) =>
  registerGameRankingComponents({ grid: gridComponents }, select)
