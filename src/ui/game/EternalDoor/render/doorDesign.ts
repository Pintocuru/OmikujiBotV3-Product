// products/src/ui/game/EternalDoor/render/doorDesign.ts
// ドット絵のドア(画像が無いときのドア)のデザインと、その描き方。
// どれを安全・ハズレに割り当てるかは scripts/eternalDoorConstants.ts の DOOR_DESIGN_*。
import type { DoorDesignKey } from '../scripts/eternalDoorConstants'

export type DoorDesign = {
  outline: string
  body: string
  panel: string
  light: string
  knob: string
  /** panel: 上下 2 枚の板 / stripe: 横縞 */
  pattern: 'panel' | 'stripe'
}

export const DOOR_DESIGNS: Record<DoorDesignKey, DoorDesign> = {
  blue: { outline: '#1b2a52', body: '#3a6fd8', panel: '#2f5cb5', light: '#7aa4f2', knob: '#ffd34d', pattern: 'panel' },
  red: { outline: '#4a1414', body: '#d84a3a', panel: '#b53a2c', light: '#f29a8c', knob: '#ffd34d', pattern: 'stripe' },
}

/** ドット絵のドア(画像が無いとき)。28×36 を基準に、幅に比例して拡縮する。cy は足元(下揃え) */
export const drawPixelDoor = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  design: DoorDesign
): void => {
  const r = w / 28
  const u = (n: number) => Math.max(1, Math.round(n * r))
  const x = Math.round(cx - w / 2)
  const y = Math.round(cy - h) // cy は足元(下揃え)
  ctx.fillStyle = design.outline
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = design.body
  ctx.fillRect(x + u(2), y + u(2), w - u(4), h - u(4))
  ctx.fillStyle = design.panel
  if (design.pattern === 'stripe') {
    for (let row = 0; row < 4; row++) ctx.fillRect(x + u(2), y + u(5) + row * u(8), w - u(4), u(4))
  } else {
    ctx.fillRect(x + u(5), y + u(5), w - u(10), u(11))
    ctx.fillRect(x + u(5), y + u(19), w - u(10), u(12))
  }
  ctx.fillStyle = design.light
  ctx.fillRect(x + u(2), y + u(2), u(2), h - u(4))
  if (design.pattern === 'panel') ctx.fillRect(x + u(5), y + u(5), w - u(10), u(1))
  ctx.fillStyle = design.knob
  ctx.fillRect(x + w - u(8), y + Math.round(h / 2), u(3), u(3))
}
