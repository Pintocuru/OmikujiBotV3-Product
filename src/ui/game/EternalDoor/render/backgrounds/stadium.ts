// products/src/ui/game/EternalDoor/render/backgrounds/stadium.ts
// 背景(ステージ)1: 競技場(屋根・観客席・芝のトラック)。1 ファイル = 1 ステージ。
// タイルは左右がつながる(横に並べて流すため)。乱数は固定の種で、いつも同じ絵になる。
import { lcg, rect } from './paint'
import { STAND_BOTTOM, TILE_W, type BackgroundDefinition } from './backgroundTypes'

export const stadiumBackground: BackgroundDefinition = {
  ground: {
    groundA: '#3f9b45',
    groundB: '#378a3d',
    track: '#c9573b',
    trackMark: '#b04830',
    lane: '#f6efe2',
    border: '#2c5f31',
  },
  /** 背景タイル 1 枚(TILE_W × STAND_BOTTOM)を描く */
  paint: (ctx) => {
    const rnd = lcg(20261215)
    const spectators = ['#f4c7a1', '#e8a97c', '#ffffff', '#e0463c', '#3f7fd6', '#f2c230', '#58b45a', '#b06ad6']
    const roofH = 34
    rect(ctx, '#8fd3f4', 0, 0, TILE_W, roofH)
    rect(ctx, '#9aa3ad', 0, 6, TILE_W, 20)
    rect(ctx, '#c3cad2', 0, 6, TILE_W, 2)
    rect(ctx, '#4d545c', 0, 26, TILE_W, 3)
    ctx.fillStyle = '#6e7680'
    for (let i = 0; i < 20; i++) {
      ctx.fillRect(i, 8 + i, 2, 1)
      ctx.fillRect(TILE_W - 1 - i, 8 + i, 2, 1)
    }
    rect(ctx, '#5a6b86', 0, roofH - 4, TILE_W, STAND_BOTTOM - roofH + 4)
    const rows = Math.floor((STAND_BOTTOM - roofH) / 8)
    for (let row = 0; row < rows; row++) {
      const y = roofH + row * 8
      rect(ctx, '#46556d', 0, y + 7, TILE_W, 1)
      for (let x = 1; x < TILE_W - 2; x += 4) {
        if (rnd() < 0.18) continue
        rect(ctx, spectators[Math.floor(rnd() * spectators.length)], x, y + 3, 2, 2)
        rect(ctx, spectators[Math.floor(rnd() * spectators.length)], x, y + 5, 2, 2)
      }
    }
  },
}
