// products/src/console/game/OshikuraChain/render/draw/board.ts
// 盤面の背景とマス目。配信スタイルで背景に薄く色を足し、ひと目で分かるようにする
import { CELL_PX } from '../../scripts/oshikuraChainConstants'
import type { DifficultyLevel } from '../../scripts/oshikuraChainConfig'
import type { GridSize } from '../../scripts/oshikuraChainEngine'

/** 盤面の背景色 (宇宙の暗い青) */
export const BOARD_BACKGROUND = '#0b1022'

/**
 * スタイル別の背景の色づけ (まったり=緑、人気=なし、炎上=赤)。RGB は 'r, g, b'。
 * 中央はほんのり、端 (四隅) に向けて濃くなるビネット。中央の濃さ → 中間 → 端の順
 */
const BOARD_TINTS: Record<DifficultyLevel, { rgb: string; alphas: readonly [number, number, number] } | null> = {
  1: { rgb: '34, 197, 94', alphas: [0.05, 0.16, 0.36] },
  2: null,
  3: { rgb: '239, 68, 68', alphas: [0.05, 0.17, 0.38] },
}

export const drawBoard = (
  ctx: CanvasRenderingContext2D,
  grid: GridSize,
  width: number,
  height: number,
  difficulty: DifficultyLevel = 2
): void => {
  ctx.fillStyle = BOARD_BACKGROUND
  ctx.fillRect(0, 0, width, height)
  const tint = BOARD_TINTS[difficulty]
  if (tint) {
    // 外側の半径は四隅までにして、端で最も濃くなるようにする (これより外へ伸ばすと、四隅でも濃さが足りない)
    const gradient = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.2,
      width / 2,
      height / 2,
      Math.hypot(width, height) / 2
    )
    const [center, middle, edge] = tint.alphas
    gradient.addColorStop(0, `rgba(${tint.rgb}, ${center})`)
    gradient.addColorStop(0.5, `rgba(${tint.rgb}, ${middle})`)
    gradient.addColorStop(1, `rgba(${tint.rgb}, ${edge})`)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let c = 0; c <= grid.cols; c++) {
    ctx.moveTo(c * CELL_PX + 0.5, 0)
    ctx.lineTo(c * CELL_PX + 0.5, height)
  }
  for (let r = 0; r <= grid.rows; r++) {
    ctx.moveTo(0, r * CELL_PX + 0.5)
    ctx.lineTo(width, r * CELL_PX + 0.5)
  }
  ctx.stroke()
}
