// products/src/ui/game/EternalDoor/render/effects.ts
// 盤面の演出(ドアの破片・押されたリアクションの絵文字)。状態を持たず、渡された配列を更新・描画する。
import { STAGE_HEIGHT, STAGE_WIDTH } from '../scripts/eternalDoorConstants'

const W = STAGE_WIDTH
const H = STAGE_HEIGHT

export type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  size: number
  color: string
}
export type Popup = { emoji: string; x: number; y: number; age: number }

const PARTICLE_GRAVITY = 420
const POPUP_SECONDS = 2
const POPUP_RISE_SPEED = 38

/** ドアの破片(ドット風の四角)を飛ばす。color を渡すと全部その色で、左へ弱く飛ぶ(跳ね返り) */
export const spawnDoorBurst = (
  particles: Particle[],
  opts: {
    x: number
    cy: number
    doorHeight: number
    count: number
    color: string | undefined
    palette: readonly string[]
  }
): void => {
  const { x, cy, doorHeight, count, color, palette } = opts
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: cy + (Math.random() - 0.5) * doorHeight,
      vx: color ? (Math.random() - 0.7) * 160 : 40 + Math.random() * 190,
      vy: -60 - Math.random() * 150,
      age: 0,
      life: 0.5 + Math.random() * 0.5,
      size: Math.random() < 0.5 ? 2 : 3,
      color: color ?? palette[Math.floor(Math.random() * palette.length)],
    })
  }
}

export const updateParticles = (particles: Particle[], dt: number): void => {
  for (const p of particles) {
    p.age += dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += PARTICLE_GRAVITY * dt
  }
  for (let i = particles.length - 1; i >= 0; i--) if (particles[i].age >= particles[i].life) particles.splice(i, 1)
}

export const drawParticles = (ctx: CanvasRenderingContext2D, particles: readonly Particle[]): void => {
  for (const p of particles) {
    ctx.fillStyle = p.color
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size)
  }
}

/** 絵文字を、盤面の下のほうのランダムな横位置から浮かべる */
export const spawnPopup = (popups: Popup[], emoji: string): void => {
  popups.push({ emoji, x: 40 + Math.random() * (W - 80), y: H - 24, age: 0 })
}

export const updatePopups = (popups: Popup[], dt: number): void => {
  for (const popup of popups) {
    popup.age += dt
    popup.y -= POPUP_RISE_SPEED * dt
  }
  for (let i = popups.length - 1; i >= 0; i--) if (popups[i].age >= POPUP_SECONDS) popups.splice(i, 1)
}

/** 押されたリアクションの絵文字(誰が押したかは分からないので、アイコンは出さない) */
export const drawPopups = (ctx: CanvasRenderingContext2D, popups: readonly Popup[]): void => {
  ctx.font = '16px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const popup of popups) {
    ctx.globalAlpha = Math.max(0, 1 - popup.age / POPUP_SECONDS)
    ctx.fillText(popup.emoji, Math.round(popup.x), Math.round(popup.y))
  }
  ctx.globalAlpha = 1
}
