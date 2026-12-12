// products/src/console/game/OshikuraChain/render/draw/word.ts
// ことば (白い札と、消えるまでの円グラフ)
import { CELL_PX, WORD_PIE_FULL_SECONDS } from '../../scripts/oshikuraChainConstants'
import type { Word } from '../../scripts/oshikuraChainEngine'

/** 白い札に、コメントの一部を 2 行まで書く (1 マスに収まるよう、3 文字ずつで折り返す)。右上に、消えるまでの円グラフ (保護時はシールドアイコン) */
export const drawWord = (ctx: CanvasRenderingContext2D, word: Word, leftSeconds: number, size: number): void => {
  const offset = (CELL_PX - size) / 2
  // 安定したボーナス語は、ギフトの保護と同じ金色の見た目にする
  const isProtected = !!word.protected || !!word.stable
  ctx.fillStyle = isProtected ? '#fffdf0' : '#ffffff'
  // 縁: ボーナス語は緑、危険語は赤 (安定・保護の金色が優先)
  ctx.strokeStyle = isProtected
    ? '#eab308'
    : word.kind === 'bonus'
      ? '#22c55e'
      : word.kind === 'danger'
        ? '#ef4444'
        : 'rgba(0,0,0,0.25)'
  ctx.lineWidth = isProtected || word.kind !== 'normal' ? 3 : 2
  ctx.beginPath()
  ctx.roundRect(offset, offset, size, size, 8)
  ctx.fill()
  // 色だけに頼らない区別: 危険語は破線、ボーナス語は二重線 (安定・保護の金色が優先)
  if (!isProtected && word.kind === 'danger') ctx.setLineDash([7, 5])
  ctx.stroke()
  ctx.setLineDash([])
  if (!isProtected && word.kind === 'bonus') {
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(offset + 4, offset + 4, size - 8, size - 8, 6)
    ctx.stroke()
  }
  const chars = Array.from(word.text)
  const lines =
    chars.length <= 3
      ? [chars.join('')]
      : [chars.slice(0, Math.ceil(chars.length / 2)).join(''), chars.slice(Math.ceil(chars.length / 2)).join('')]
  ctx.fillStyle = '#222222'
  ctx.font = 'bold 18px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lineHeight = 22
  lines.forEach((line, i) =>
    ctx.fillText(line, CELL_PX / 2, CELL_PX / 2 + 2 + (i - (lines.length - 1) / 2) * lineHeight, size - 6)
  )

  const radius = 8
  const cx = CELL_PX - offset - radius - 1
  const cy = offset + radius + 1

  if (isProtected) {
    // 保護中: 金色の星/シールドバッジを表示 (爆発しない)
    ctx.fillStyle = '#eab308'
    ctx.strokeStyle = '#ca8a04'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, radius + 1, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 10px sans-serif'
    ctx.fillText('★', cx, cy + 1)
  } else {
    // 円グラフ: 札の右上の角に、残り時間ぶんの扇を描く (時計回りに減る。残りが少ないほど、緑から赤へ)。
    // WORD_PIE_FULL_SECONDS を満タンとし、超えたぶんは冷たい色 (空色) の円を上に重ねる (余裕のある札が見分けられる)
    const ratio = Math.min(1, Math.max(0, leftSeconds / WORD_PIE_FULL_SECONDS))
    const overRatio = Math.min(1, Math.max(0, (leftSeconds - WORD_PIE_FULL_SECONDS) / WORD_PIE_FULL_SECONDS))
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, radius + 1.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    const sector = (r: number, color: string) => {
      if (r <= 0) return
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r)
      ctx.closePath()
      ctx.fill()
    }
    sector(ratio, `hsl(${Math.round(ratio * 120)}, 80%, 48%)`)
    sector(overRatio, '#38bdf8')
  }
}
