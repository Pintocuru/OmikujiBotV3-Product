// products/src/ui/game/EternalDoor/render/backgrounds/paint.ts
// 背景のドット絵を描くための小さな道具(各ステージが共通で使う)。

/** 固定の種の乱数(いつも同じ絵になる) */
export const lcg = (seed: number) => {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

export const rect = (ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}
