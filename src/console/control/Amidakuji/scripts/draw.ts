// products/src/console/control/Amidakuji/scripts/draw.ts
// 抽選の確定: 参加者にゴール(当たり・はずれ)を割り当て、当たりを引いた人を、順位順に並べて返す
import { generateShuffledGoals, type PrizeInput } from './goals'

export type DrawWinner<P> = {
  player: P
  /** 当たりの景品名 */
  prize: string
}

/** Fisher-Yates でシャッフル (元の配列は変更しない) */
const shuffle = <T>(items: readonly T[], rng: () => number): T[] => {
  const list = [...items]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

/**
 * 当たりを引いた人を決める
 * - 参加者の並びにゴールを割り当てる (generateShuffledGoals を流用。当たり合計 > 参加者数なら例外)
 * - 当たりを引いた人を、ランダムに並べ替える。この並びが順位になる (当選者の中でランダムに決まる)
 */
export const drawWinners = <P>(
  players: readonly P[],
  prizes: readonly PrizeInput[],
  loseLabel: string,
  rng: () => number = Math.random
): DrawWinner<P>[] => {
  const goals = generateShuffledGoals(prizes, players.length, loseLabel, rng)
  const winners: DrawWinner<P>[] = []
  players.forEach((player, index) => {
    const goal = goals[index]
    if (goal?.isHit) winners.push({ player, prize: goal.name })
  })
  return shuffle(winners, rng)
}
