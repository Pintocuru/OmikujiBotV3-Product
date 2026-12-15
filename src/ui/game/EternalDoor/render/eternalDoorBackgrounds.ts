// products/src/ui/game/EternalDoor/render/eternalDoorBackgrounds.ts
// 背景 6 種のドット絵。屋根・壁・観客席などの「流れる背景」の 1 タイル(横にタイルして流す)と、地面・トラックの色を作る。
// タイルは左右がつながる(横に並べて流すため)。乱数は固定の種で、いつも同じ絵になる。
import type { EternalDoorBackgroundType } from '@product/types/ui'

export const TILE_W = 64
/** 背景タイルの高さ(ここから下が、地面) */
export const STAND_BOTTOM = 100

export type BackgroundTheme = {
  /** 流れる背景(0〜STAND_BOTTOM) */
  tile: HTMLCanvasElement
  /** 背景と最初のレーンの間の地面(縞) */
  groundA: string
  groundB: string
  /** トラック(レーン)・目印・区切り線・下の縁 */
  track: string
  trackMark: string
  lane: string
  border: string
}

const lcg = (seed: number) => {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

type Ctx = CanvasRenderingContext2D
const rect = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

// ---- 1. 競技場 ----
const paintStadium = (ctx: Ctx): void => {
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
}

// ---- 2. 学校の運動会(校舎・万国旗・テント・木) ----
const paintSchool = (ctx: Ctx): void => {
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
}

// ---- 3. 商店街(アーケードの屋根・店先・日よけ) ----
const paintShopping = (ctx: Ctx): void => {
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
}

// ---- 4. 駅のコンコース(天井・大きな窓・発車案内) ----
const paintStation = (ctx: Ctx): void => {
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
}

// ---- 5. 神社の参道(鳥居・杉・石灯籠) ----
const paintShrine = (ctx: Ctx): void => {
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
}

// ---- 6. 宇宙ステーション(窓の外の惑星・星・パネル) ----
const paintSpace = (ctx: Ctx): void => {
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
  for (let i = 0; i < 26; i++) rect(ctx, rnd() < 0.3 ? '#9fd6ff' : '#ffffff', 9 + Math.floor(rnd() * 46), 19 + Math.floor(rnd() * 50), 1, 1)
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
  for (const [x, y] of [[8, 18], [54, 18], [8, 70], [54, 70]]) rect(ctx, '#9aa3b8', x, y, 1, 1)
  for (let x = 4; x < TILE_W; x += 8) rect(ctx, (x / 8) % 2 === 0 ? '#58e07a' : '#ffb347', x, 86, 2, 2)
  rect(ctx, '#1c2438', 0, 90, TILE_W, 10)
}

const PAINTERS: Record<EternalDoorBackgroundType, (ctx: Ctx) => void> = {
  stadium: paintStadium,
  schoolSportsDay: paintSchool,
  shoppingStreet: paintShopping,
  stationConcourse: paintStation,
  shrineApproach: paintShrine,
  spaceStation: paintSpace,
}

const GROUND: Record<EternalDoorBackgroundType, Omit<BackgroundTheme, 'tile'>> = {
  stadium: { groundA: '#3f9b45', groundB: '#378a3d', track: '#c9573b', trackMark: '#b04830', lane: '#f6efe2', border: '#2c5f31' },
  schoolSportsDay: { groundA: '#d9c08a', groundB: '#cdb27a', track: '#b5653f', trackMark: '#a05734', lane: '#fffaf0', border: '#8a6f45' },
  shoppingStreet: { groundA: '#b8a99a', groundB: '#a99a8b', track: '#8c7b6b', trackMark: '#7a6a5b', lane: '#e8dccd', border: '#5b4e42' },
  stationConcourse: { groundA: '#d8d5cf', groundB: '#cbc8c2', track: '#6d7280', trackMark: '#5d6270', lane: '#f3d44a', border: '#3a3f4b' },
  shrineApproach: { groundA: '#c9c2b0', groundB: '#bdb5a2', track: '#a39b8c', trackMark: '#928a7b', lane: '#efe8d6', border: '#4a4338' },
  spaceStation: { groundA: '#3a4256', groundB: '#343b4e', track: '#4a5570', trackMark: '#5b6890', lane: '#59e0ff', border: '#151a2a' },
}

/** 背景 1 種ぶんのタイルと色を作る(作るのは使うときだけ。Stage が覚えておく) */
export const buildBackgroundTheme = (key: EternalDoorBackgroundType): BackgroundTheme => {
  const tile = document.createElement('canvas')
  tile.width = TILE_W
  tile.height = STAND_BOTTOM
  const ctx = tile.getContext('2d')
  if (ctx) PAINTERS[key](ctx)
  return { tile, ...GROUND[key] }
}
