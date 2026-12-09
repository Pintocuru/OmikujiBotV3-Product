// products/src/layout/common/gameRankingVariant.ts
// 本体の GameRanking に Product の grid セットを足した runtime / レイアウト
// 同じ manifest 内で同じ kind の runtime は 1 つの定義オブジェクトを共有する(別オブジェクトだと登録時に例外になる)
import { defineLayout } from '@/register/define/defineLayout'
import { gameRankingRuntime } from '@/ui/game/GameRanking/definition'
import { gameRankingLayout } from '@/layout/gameRanking.layout'
import { registerGridRankingComponents } from '@product/ui/game/GameRanking/components/grid/register'

export const gameRankingProductRuntime = {
  ...gameRankingRuntime,
  registerComponents: (select: ReadonlySet<string>) => {
    gameRankingRuntime.registerComponents?.(select)
    registerGridRankingComponents(select)
  },
}

export const gameRankingProductLayout = defineLayout({
  ...gameRankingLayout,
  uis: [gameRankingProductRuntime],
})
