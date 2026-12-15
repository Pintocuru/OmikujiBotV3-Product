// products/src/ui/game/EternalDoor/render/backgrounds/spaceStation.ts
// 背景(ステージ)6: 宇宙ステーション(窓の外の惑星・星・パネル)。1 ファイル = 1 ステージ。
// タイルは左右がつながる(横に並べて流すため)。乱数は固定の種で、いつも同じ絵になる。
import { lcg, rect } from './paint'
import { STAND_BOTTOM, TILE_W, type BackgroundDefinition } from './backgroundTypes'

export const spaceStationBackground: BackgroundDefinition = {
  ground: {
    groundA: '#3a4256',
    groundB: '#343b4e',
    track: '#4a5570',
    trackMark: '#5b6890',
    lane: '#59e0ff',
    border: '#151a2a',
  },
  /** 背景タイル 1 枚(TILE_W × STAND_BOTTOM)を描く */
  paint: (ctx) => {
    const rnd = lcg(5150)
    rect(ctx, '#252d44', 0, 0, TILE_W, STAND_BOTTOM)
    for (let y = 10; y < STAND_BOTTOM; y += 22) rect(ctx, '#1c2438', 0, y, TILE_W, 1)
    // 窓(外は宇宙)
    rect(ctx, '#59627a', 6, 16, 52, 56)
    ctx.save()
    ctx.beginPath()
    ctx.rect(9, 19, 46, 50)
    ctx.clip()
    rect(ctx, '#05070f', 9, 19, 46, 50)
    for (let i = 0; i < 26; i++)
      rect(ctx, rnd() < 0.3 ? '#9fd6ff' : '#ffffff', 9 + Math.floor(rnd() * 46), 19 + Math.floor(rnd() * 50), 1, 1)
    const cx = 40
    const cy = 62
    const radius = 16
    for (let dy = -radius; dy <= radius; dy++) {
      const half = Math.floor(Math.sqrt(radius * radius - dy * dy))
      rect(ctx, dy < -6 ? '#6fb6ff' : '#3f7fd6', cx - half, cy + dy, half * 2, 1)
    }
    rect(ctx, '#ffffff', cx - 8, cy - 10, 6, 1)
    ctx.restore()
    rect(ctx, '#59627a', 31, 19, 2, 50)
    // リベットと下のランプ
    for (const [x, y] of [
      [8, 18],
      [54, 18],
      [8, 70],
      [54, 70],
    ])
      rect(ctx, '#9aa3b8', x, y, 1, 1)
    for (let x = 4; x < TILE_W; x += 8) rect(ctx, (x / 8) % 2 === 0 ? '#58e07a' : '#ffb347', x, 86, 2, 2)
    rect(ctx, '#1c2438', 0, 90, TILE_W, 10)
  },
}
