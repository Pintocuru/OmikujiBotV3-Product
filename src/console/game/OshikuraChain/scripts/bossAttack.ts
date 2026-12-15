// products/src/console/game/OshikuraChain/scripts/bossAttack.ts
// ボスラッシュ (ボスアタック) の判定 (純粋関数)。盤面への組み込みはエンジンが行う
import {
  BOSS_ATTACK_PROFILES,
  BOSS_WAVE_WORDS_MAX,
  BOSS_WAVE_WORDS_MIN,
  WORD_SECONDS_MAX,
  WORD_SECONDS_MIN,
  type BossAttackProfile,
} from './oshikuraChainConstants'
import type { DifficultyLevel } from './oshikuraChainConfig'
import type { Rng } from '../../common/rng'

/** 配信スタイル別のボスラッシュの設定。まったり (1) は null (発動しない) */
export const bossProfileOf = (difficulty: DifficultyLevel): BossAttackProfile | null =>
  BOSS_ATTACK_PROFILES[difficulty] ?? null

/** 1 波の語数 (5〜8 の整数をランダム) */
export const bossWaveWordCount = (rng: Rng): number =>
  BOSS_WAVE_WORDS_MIN + Math.floor(rng() * (BOSS_WAVE_WORDS_MAX - BOSS_WAVE_WORDS_MIN + 1))

/** 1 波の生存時間 (通常のことばと同じ範囲から 1 つ引き、その波の全語で同じにする) */
export const bossWaveLifeSeconds = (rng: Rng): number =>
  WORD_SECONDS_MIN + rng() * (WORD_SECONDS_MAX - WORD_SECONDS_MIN)

/**
 * 次の発動時刻。予定時刻から interval ごとに進め、現在時刻より未来の最初の時刻を返す
 * (前のボスラッシュが終わる前に次の時刻が来たら、その回は飛ばす)
 */
export const nextBossAttackAt = (scheduledAt: number, elapsedSeconds: number, intervalSeconds: number): number => {
  let next = scheduledAt + intervalSeconds
  while (next <= elapsedSeconds) next += intervalSeconds
  return next
}
