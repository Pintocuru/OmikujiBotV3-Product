// products/src/console/game/OshikuraChain/scripts/wordPlacement.ts
// ことばを降らせるマスの選び方 (純粋関数)。短い間に降ったことばの横に並ぶようにして、押し出しのチャンスを作る
import type { Rng } from '../../common/rng'

export type Cell = { col: number; row: number }

/**
 * 空きマスから 1 つ選ぶ。
 * clusterChance の確率で、アンカー (基準になる語) の左隣または右隣の空きマスからランダムに 1 つ選ぶ。
 * 候補がなければ、または確率に外れたら、空きマスのランダム。
 * 乱数は「横並びにするか」の判定に 1 回、候補の選択に 1 回使う (再現できる手順)
 */
export const pickWordCell = (
  freeCells: readonly Cell[],
  anchors: readonly Cell[],
  clusterChance: number,
  rng: Rng
): Cell | null => {
  if (!freeCells.length) return null
  if (anchors.length && clusterChance > 0 && rng() < clusterChance) {
    const free = new Set(freeCells.map((c) => `${c.col},${c.row}`))
    const candidates: Cell[] = []
    const seen = new Set<string>()
    for (const anchor of anchors) {
      for (const col of [anchor.col - 1, anchor.col + 1]) {
        const key = `${col},${anchor.row}`
        if (free.has(key) && !seen.has(key)) {
          seen.add(key)
          candidates.push({ col, row: anchor.row })
        }
      }
    }
    if (candidates.length) return candidates[Math.floor(rng() * candidates.length)]
  }
  return freeCells[Math.floor(rng() * freeCells.length)]
}
