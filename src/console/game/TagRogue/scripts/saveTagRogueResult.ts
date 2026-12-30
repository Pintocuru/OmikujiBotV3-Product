// products/src/console/game/TagRogue/scripts/saveTagRogueResult.ts
// リザルトを配信単位のゲームログへ保存する
import { nanoid } from 'nanoid'
import { gameStateApi } from '@/manager/services/gameStateApi'
import type { TagRogue } from './tagRogueEngine'

export const saveTagRogueResult = async (game: TagRogue) => {
  const result = {
    floor: game.floor,
    served: game.served,
    eaten: game.eaten,
    recipes: game.madeRecipes.map((r) => r.word),
    reason: game.overReason,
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
        score: result.served,
        item: JSON.stringify(result),
        flag: result.cleared,
        createdAt: Date.now(),
      },
      undefined,
      { label: 'TagRogue', scoreLabel: '料理を出した数', itemLabel: 'プレイ結果', flagLabel: 'クリア' }
    )
  } catch (error) {
    console.error('[TagRogue] リザルト保存に失敗しました:', error)
  }
}
