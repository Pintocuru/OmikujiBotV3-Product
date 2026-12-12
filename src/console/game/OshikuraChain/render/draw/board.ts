// products/src/console/game/OshikuraChain/render/draw/board.ts
// 盤面の背景とマス目。配信スタイルで背景に薄く色を足し、ひと目で分かるようにする
import { CELL_PX } from '../../scripts/oshikuraChainConstants'
import type { DifficultyLevel } from '../../scripts/oshikuraChainConfig'
import type { GridSize } from '../../scripts/oshikuraChainEngine'

/** 盤面の背景色 (宇宙の暗い青) */
export const BOARD_BACKGROUND = '#0b1022'

/** スタイル別の背景の色づけ (端だけ濃くなるビネット。まったり=緑、人気=なし、炎上=赤) */
const BOARD_TINTS: Record<DifficultyLevel, string | null> = {
  1: 'rgba(34, 197, 94, 0.20)',
  2: null,
  3: 'rgba(239, 68, 68, 0.22)',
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
    const gradient = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.35,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    )
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)')
    gradient.addColorStop(1, tint)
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
