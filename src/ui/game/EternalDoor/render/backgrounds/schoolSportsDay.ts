// products/src/ui/game/EternalDoor/render/backgrounds/schoolSportsDay.ts
// 背景(ステージ)2: 学校の運動会(校舎・万国旗・テント・木)。1 ファイル = 1 ステージ。タイルは左右がつながる(横に並べて流すため)。
import { rect } from './paint'
import { STAND_BOTTOM, TILE_W, type BackgroundDefinition } from './backgroundTypes'

export const schoolSportsDayBackground: BackgroundDefinition = {
  ground: {
    groundA: '#d9c08a',
    groundB: '#cdb27a',
    track: '#b5653f',
    trackMark: '#a05734',
    lane: '#fffaf0',
    border: '#8a6f45',
  },
  /** 背景タイル 1 枚(TILE_W × STAND_BOTTOM)を描く */
  paint: (ctx) => {
    rect(ctx, '#8fd3f4', 0, 0, TILE_W, STAND_BOTTOM)
    rect(ctx, '#ffffff', 6, 6, 12, 3)
    rect(ctx, '#ffffff', 40, 12, 14, 3)
    // 校舎
    rect(ctx, '#b0523c', 0, 26, TILE_W, 6)
    rect(ctx, '#efe3c6', 0, 32, TILE_W, 68)
    for (const y of [38, 58]) {
      for (let x = 4; x < TILE_W; x += 16) {
        rect(ctx, '#6e7a86', x, y, 10, 11)
        rect(ctx, '#9fd0ec', x + 1, y + 1, 8, 9)
        rect(ctx, '#6e7a86', x + 4, y + 1, 1, 9)
      }
    }
    // 万国旗(ひもと小さな旗)
    rect(ctx, '#555555', 0, 12, TILE_W, 1)
    const flags = ['#e0463c', '#f2c230', '#3f7fd6', '#58b45a', '#ffffff', '#e87fb0']
    for (let x = 0; x < TILE_W; x += 8) {
      ctx.fillStyle = flags[(x / 8) % flags.length]
      ctx.fillRect(x + 1, 13, 5, 3)
      ctx.fillRect(x + 2, 16, 3, 2)
    }
    // 紅白のテントと木
    rect(ctx, '#ffffff', 6, 78, 26, 6)
    for (let x = 6; x < 32; x += 6) rect(ctx, '#e0463c', x, 78, 3, 6)
    rect(ctx, '#7a5a3a', 8, 84, 2, 16)
    rect(ctx, '#7a5a3a', 28, 84, 2, 16)
    rect(ctx, '#6b4a2f', 50, 80, 3, 20)
    rect(ctx, '#3f8a4c', 44, 66, 15, 12)
    rect(ctx, '#2f6b3c', 46, 70, 11, 8)
  },
}
