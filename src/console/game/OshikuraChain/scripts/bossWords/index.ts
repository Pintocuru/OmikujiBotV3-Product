// products/src/console/game/OshikuraChain/scripts/bossWords/index.ts
// ボスラッシュのことばの選択。言語ごとのプールを持ち、該当言語がなければ ja に落とす
import type { DifficultyLevel } from '../oshikuraChainConfig'
import type { Rng } from '../rng'
import { JA_BOSS_WORDS_ON_FIRE, JA_BOSS_WORDS_POPULAR } from './ja'

/** 言語・配信スタイルごとのワードプール。言語を足すときは、ここに 1 行追加する */
const BOSS_WORD_POOLS: Record<string, Partial<Record<DifficultyLevel, readonly string[]>>> = {
  ja: {
    2: JA_BOSS_WORDS_POPULAR,
    3: JA_BOSS_WORDS_ON_FIRE,
  },
}

const FALLBACK_LOCALE = 'ja'

/** ボスラッシュの語を 1 つ選ぶ (まったりでは発動しないので、人気のプールに落とす) */
export const pickBossWord = (difficulty: DifficultyLevel, locale: string, rng: Rng): string => {
  const pool =
    BOSS_WORD_POOLS[locale]?.[difficulty] ??
    BOSS_WORD_POOLS[FALLBACK_LOCALE][difficulty] ??
    JA_BOSS_WORDS_POPULAR
  return pool[Math.floor(rng() * pool.length)]
}
