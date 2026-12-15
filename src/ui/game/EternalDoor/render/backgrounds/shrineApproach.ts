// products/src/ui/game/EternalDoor/render/backgrounds/shrineApproach.ts
// 背景(ステージ)5: 神社の参道(鳥居・杉・石灯籠)。1 ファイル = 1 ステージ。タイルは左右がつながる(横に並べて流すため)。
import { rect } from './paint'
import { STAND_BOTTOM, TILE_W, type BackgroundDefinition } from './backgroundTypes'

export const shrineApproachBackground: BackgroundDefinition = {
  ground: {
    groundA: '#c9c2b0',
    groundB: '#bdb5a2',
    track: '#a39b8c',
    trackMark: '#928a7b',
    lane: '#efe8d6',
    border: '#4a4338',
  },
  /** 背景タイル 1 枚(TILE_W × STAND_BOTTOM)を描く */
  paint: (ctx) => {
    rect(ctx, '#9fd6c4', 0, 0, TILE_W, STAND_BOTTOM)
    for (const x of [4, 42]) {
      rect(ctx, '#4a3526', x + 5, 40, 3, 60)
      rect(ctx, '#2f6b3c', x, 14, 13, 30)
      rect(ctx, '#3f8a4c', x + 2, 18, 9, 22)
      rect(ctx, '#245530', x + 4, 8, 5, 8)
    }
    // 鳥居(中央)
    rect(ctx, '#222222', 14, 30, 36, 3)
    rect(ctx, '#c8372d', 16, 33, 32, 4)
    rect(ctx, '#c8372d', 20, 42, 24, 3)
    rect(ctx, '#c8372d', 22, 37, 4, 63)
    rect(ctx, '#c8372d', 38, 37, 4, 63)
    rect(ctx, '#222222', 22, 92, 4, 8)
    rect(ctx, '#222222', 38, 92, 4, 8)
    // 石灯籠
    rect(ctx, '#9a9a96', 56, 78, 6, 3)
    rect(ctx, '#b4b4b0', 57, 81, 4, 6)
    rect(ctx, '#ffd98a', 58, 83, 2, 2)
    rect(ctx, '#9a9a96', 57, 87, 4, 13)
  },
}
