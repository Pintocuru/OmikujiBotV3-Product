// products/src/ui/game/EternalDoor/render/backgrounds/stationConcourse.ts
// 背景(ステージ)4: 駅のコンコース(天井・大きな窓・発車案内)。1 ファイル = 1 ステージ。タイルは左右がつながる(横に並べて流すため)。
import { rect } from './paint'
import { TILE_W, type BackgroundDefinition } from './backgroundTypes'

export const stationConcourseBackground: BackgroundDefinition = {
  ground: {
    groundA: '#d8d5cf',
    groundB: '#cbc8c2',
    track: '#6d7280',
    trackMark: '#5d6270',
    lane: '#f3d44a',
    border: '#3a3f4b',
  },
  /** 背景タイル 1 枚(TILE_W × STAND_BOTTOM)を描く */
  paint: (ctx) => {
    rect(ctx, '#dfe3e8', 0, 0, TILE_W, 18)
    for (const x of [6, 38]) rect(ctx, '#ffffff', x, 6, 20, 4)
    rect(ctx, '#9aa3ad', 0, 16, TILE_W, 2)
    rect(ctx, '#e9e6df', 0, 18, TILE_W, 82)
    // 発車案内
    rect(ctx, '#1d2430', 14, 20, 36, 8)
    for (let x = 17; x < 48; x += 6) {
      rect(ctx, '#ffb347', x, 22, 3, 1)
      rect(ctx, '#7fe08a', x, 25, 3, 1)
    }
    // 大きな窓
    rect(ctx, '#7a838e', 12, 32, 40, 40)
    rect(ctx, '#a9d8f0', 14, 34, 36, 36)
    for (let x = 14 + 12; x < 50; x += 12) rect(ctx, '#7a838e', x, 34, 1, 36)
    rect(ctx, '#7a838e', 14, 52, 36, 1)
    rect(ctx, '#ffffff', 18, 38, 8, 3)
    // 柱
    rect(ctx, '#b9bfc7', 0, 18, 6, 82)
    rect(ctx, '#d4d9df', 1, 18, 1, 82)
    rect(ctx, '#cfd2d6', 0, 88, TILE_W, 12)
  },
}
