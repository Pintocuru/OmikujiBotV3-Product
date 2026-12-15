// products/src/console/game/ReactionRescue/scripts/autoReaction.ts
// オート降下: 実際のリアクションが来ないときに、疑似リアクションを 1 秒ぶん作る (純粋関数)
import { REACTION_KEYS } from './reactionRescueConstants'
import type { ReactionCounts } from './reactionRescueEngine'
import type { Rng } from '../../common/rng'

/** 経過時間 (秒) が長いほど、1 秒あたりの数が少しずつ増える (仮。1 → 最大 6 くらい) */
export const autoReactionCounts = (rng: Rng, elapsedSeconds: number): ReactionCounts => {
  const total = 1 + Math.floor(rng() * (1 + Math.min(5, elapsedSeconds / 60)))
  const counts: ReactionCounts = {}
  for (let i = 0; i < total; i++) {
    const key = REACTION_KEYS[Math.floor(rng() * REACTION_KEYS.length)]
    counts[key] = (counts[key] ?? 0) + 1
  }
  return counts
}
