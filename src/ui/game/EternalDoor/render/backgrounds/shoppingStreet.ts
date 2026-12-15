// products/src/ui/game/EternalDoor/render/backgrounds/shoppingStreet.ts
// 背景(ステージ)3: 商店街(アーケードの屋根・店先・日よけ)。1 ファイル = 1 ステージ。タイルは左右がつながる(横に並べて流すため)。
import { rect } from './paint'
import { TILE_W, type BackgroundDefinition } from './backgroundTypes'

export const shoppingStreetBackground: BackgroundDefinition = {
  ground: {
    groundA: '#b8a99a',
    groundB: '#a99a8b',
    track: '#8c7b6b',
    trackMark: '#7a6a5b',
    lane: '#e8dccd',
    border: '#5b4e42',
  },
  /** 背景タイル 1 枚(TILE_W × STAND_BOTTOM)を描く */
  paint: (ctx) => {
    rect(ctx, '#3b3f4a', 0, 0, TILE_W, 14)
    for (let x = 4; x < TILE_W; x += 16) {
      rect(ctx, '#ffe9a8', x, 10, 6, 3)
      rect(ctx, '#fff6d6', x + 1, 10, 4, 1)
    }
    rect(ctx, '#2a2d36', 0, 14, TILE_W, 2)
    const shops = [
      { wall: '#c98a5a', awning: '#e0463c', sign: '#f2e6c8' },
      { wall: '#6aa0a8', awning: '#58b45a', sign: '#f4d35e' },
    ]
    shops.forEach((shop, i) => {
      const x0 = i * 32
      rect(ctx, shop.wall, x0, 16, 32, 84)
      rect(ctx, shop.sign, x0 + 4, 18, 24, 8)
      for (let k = 0; k < 5; k++) rect(ctx, '#7a5a3a', x0 + 6 + k * 4, 21, 2, 2)
      for (let x = 0; x < 32; x += 4) rect(ctx, x % 8 === 0 ? shop.awning : '#ffffff', x0 + x, 30, 4, 8)
      rect(ctx, '#2a3440', x0 + 4, 42, 24, 44)
      rect(ctx, '#ffd98a', x0 + 8, 62, 6, 6)
      rect(ctx, '#f28b82', x0 + 18, 56, 6, 12)
      rect(ctx, '#46556d', x0 + 4, 76, 24, 2)
    })
    rect(ctx, '#8c7b6b', 0, 90, TILE_W, 10)
  },
}
