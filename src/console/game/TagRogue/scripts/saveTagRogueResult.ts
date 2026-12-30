// products/src/console/game/TagRogue/scripts/saveTagRogueResult.ts
// リザルトを配信単位のゲームログへ保存する
import { nanoid } from 'nanoid'
import { gameStateApi } from '@/manager/services/gameStateApi'
import type { TagRogue } from './tagRogueEngine'

export const saveTagRogueResult = async (game: TagRogue) => {
  const result = {
    floor: game.floor,
    rescued: game.rescuedTotal,
    recipes: [...game.made],
    elapsed: Math.floor(game.elapsed),
    cleared: game.status === 'clear',
  }
  try {
    await gameStateApi.appendGameLog(
      'tagRogue',
      {
        id: 'tagrogue-' + nanoid(12),
        userId: 'tagrogue',
        userName: 'TagRogue',
        score: result.floor,
        item: JSON.stringify(result),
        flag: result.cleared,
        createdAt: Date.now(),
      },
      undefined,
      { label: 'TagRogue', scoreLabel: '到達階層', itemLabel: 'プレイ結果', flagLabel: 'クリア' }
    )
  } catch (error) {
    console.error('[TagRogue] リザルト保存に失敗しました:', error)
  }
}
