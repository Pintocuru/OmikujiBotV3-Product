// products/src/ui/game/EternalDoor/render/drawScene.ts
// 盤面の下地(流れる背景・地面・トラック・ヒントの光)を描く。状態は持たず、毎フレーム渡された値で描く。
import {
  BACKGROUND_SCROLL_SPEED,
  GROUND_SCROLL_SPEED,
  LANE_COUNT,
  LANE_HEIGHT,
  LANE_TOP,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  laneCenterY,
} from '../scripts/eternalDoorConstants'
import { STAND_BOTTOM, TILE_W, type BackgroundTheme } from './backgrounds'

const W = STAGE_WIDTH
const H = STAGE_HEIGHT

const GRASS_TOP = STAND_BOTTOM
const TRACK_BOTTOM = LANE_TOP + LANE_HEIGHT * LANE_COUNT

/** ヒントの光り方(ゆっくり 1 周 約 3 秒) */
const HINT_GLOW_SPEED = 2
// ヒントの光の色。背景・地面の色は backgrounds/ の各ステージ
const HINT_COLOR = '#ffe36e'

/** 屋根・観客席などの背景(右から左へ流れる)と、その下の地面(縞が流れる) */
export const drawBackground = (ctx: CanvasRenderingContext2D, theme: BackgroundTheme, scrollClock: number): void => {
  const offset = Math.floor(scrollClock * BACKGROUND_SCROLL_SPEED) % TILE_W
  for (let x = -offset; x < W; x += TILE_W) ctx.drawImage(theme.tile, x, 0)

  // 地面(縞が流れる)
  const stripe = 16
  const groundOffset = Math.floor(scrollClock * GROUND_SCROLL_SPEED) % (stripe * 2)
  ctx.fillStyle = theme.groundA
  ctx.fillRect(0, GRASS_TOP, W, LANE_TOP - GRASS_TOP)
  ctx.fillStyle = theme.groundB
  for (let x = -groundOffset; x < W; x += stripe * 2) ctx.fillRect(x, GRASS_TOP, stripe, LANE_TOP - GRASS_TOP)
}

/** トラックとレーン(右から左へ流れる) */
export const drawTrack = (ctx: CanvasRenderingContext2D, theme: BackgroundTheme, scrollClock: number): void => {
  ctx.fillStyle = theme.track
  ctx.fillRect(0, LANE_TOP, W, LANE_HEIGHT * LANE_COUNT)

  const markSpacing = 40
  const offset = Math.floor(scrollClock * GROUND_SCROLL_SPEED) % markSpacing
  ctx.fillStyle = theme.trackMark
  for (let lane = 0; lane < LANE_COUNT; lane++) {
    const y = laneCenterY(lane)
    for (let x = -offset; x < W; x += markSpacing) ctx.fillRect(x, y, 14, 2)
  }

  ctx.fillStyle = theme.lane
  for (let i = 0; i <= LANE_COUNT; i++) ctx.fillRect(0, LANE_TOP + i * LANE_HEIGHT - (i === LANE_COUNT ? 2 : 0), W, 2)
  ctx.fillStyle = theme.border
  ctx.fillRect(0, TRACK_BOTTOM, W, H - TRACK_BOTTOM)
}

/** 答えが光るレーン(安全レーン 1 つだけ。ゆっくり明るさが変わるだけで、点滅はしない) */
export const drawHint = (ctx: CanvasRenderingContext2D, clock: number, hintLane: number): void => {
  const blink = 0.7 + 0.3 * Math.sin(clock * HINT_GLOW_SPEED)
  const y = LANE_TOP + hintLane * LANE_HEIGHT
  ctx.fillStyle = `rgba(255, 227, 110, ${(0.5 * blink).toFixed(3)})`
  ctx.fillRect(0, y, W, LANE_HEIGHT)
  ctx.fillStyle = HINT_COLOR
  ctx.fillRect(0, y, W, 2)
  ctx.fillRect(0, y + LANE_HEIGHT - 2, W, 2)
}
