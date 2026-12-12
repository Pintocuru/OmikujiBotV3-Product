// products/src/console/game/OshikuraChain/scripts/bossWords/index.ts
// ボスラッシュのことばの選択。言語ごとのプールを持ち、該当言語がなければ ja に落とす
import type { DifficultyLevel } from '../oshikuraChainConfig'
import type { Rng } from '../rng'
import { EN_BOSS_WORDS_ON_FIRE, EN_BOSS_WORDS_POPULAR } from './en'
import { JA_BOSS_WORDS_ON_FIRE, JA_BOSS_WORDS_POPULAR } from './ja'
import { KO_BOSS_WORDS_ON_FIRE, KO_BOSS_WORDS_POPULAR } from './ko'
import { TH_BOSS_WORDS_ON_FIRE, TH_BOSS_WORDS_POPULAR } from './th'
import { ZH_CN_BOSS_WORDS_ON_FIRE, ZH_CN_BOSS_WORDS_POPULAR } from './zh-CN'
import { ZH_TW_BOSS_WORDS_ON_FIRE, ZH_TW_BOSS_WORDS_POPULAR } from './zh-TW'
import { ID_BOSS_WORDS_ON_FIRE, ID_BOSS_WORDS_POPULAR } from './id'
import { VI_BOSS_WORDS_ON_FIRE, VI_BOSS_WORDS_POPULAR } from './vi'
import { ES_BOSS_WORDS_ON_FIRE, ES_BOSS_WORDS_POPULAR } from './es'
import { PT_BOSS_WORDS_ON_FIRE, PT_BOSS_WORDS_POPULAR } from './pt'
import { FIL_BOSS_WORDS_ON_FIRE, FIL_BOSS_WORDS_POPULAR } from './fil'
import { MS_BOSS_WORDS_ON_FIRE, MS_BOSS_WORDS_POPULAR } from './ms'
import { AR_BOSS_WORDS_ON_FIRE, AR_BOSS_WORDS_POPULAR } from './ar'

/** 言語・配信スタイルごとのワードプール。言語を足すときは、ここに 1 行追加する */
const BOSS_WORD_POOLS: Record<string, Partial<Record<DifficultyLevel, readonly string[]>>> = {
  ja: {
    2: JA_BOSS_WORDS_POPULAR,
    3: JA_BOSS_WORDS_ON_FIRE,
  },
  en: {
    2: EN_BOSS_WORDS_POPULAR,
    3: EN_BOSS_WORDS_ON_FIRE,
  },
  ko: {
    2: KO_BOSS_WORDS_POPULAR,
    3: KO_BOSS_WORDS_ON_FIRE,
  },
  'zh-TW': {
    2: ZH_TW_BOSS_WORDS_POPULAR,
    3: ZH_TW_BOSS_WORDS_ON_FIRE,
  },
  'zh-CN': {
    2: ZH_CN_BOSS_WORDS_POPULAR,
    3: ZH_CN_BOSS_WORDS_ON_FIRE,
  },
  th: {
    2: TH_BOSS_WORDS_POPULAR,
    3: TH_BOSS_WORDS_ON_FIRE,
  },
  id: {
    2: ID_BOSS_WORDS_POPULAR,
    3: ID_BOSS_WORDS_ON_FIRE,
  },
  vi: {
    2: VI_BOSS_WORDS_POPULAR,
    3: VI_BOSS_WORDS_ON_FIRE,
  },
  es: {
    2: ES_BOSS_WORDS_POPULAR,
    3: ES_BOSS_WORDS_ON_FIRE,
  },
  pt: {
    2: PT_BOSS_WORDS_POPULAR,
    3: PT_BOSS_WORDS_ON_FIRE,
  },
  fil: {
    2: FIL_BOSS_WORDS_POPULAR,
    3: FIL_BOSS_WORDS_ON_FIRE,
  },
  ms: {
    2: MS_BOSS_WORDS_POPULAR,
    3: MS_BOSS_WORDS_ON_FIRE,
  },
  ar: {
    2: AR_BOSS_WORDS_POPULAR,
    3: AR_BOSS_WORDS_ON_FIRE,
  },
}

const FALLBACK_LOCALE = 'ja'

/** ボスラッシュの語を 1 つ選ぶ (まったりでは発動しないので、人気のプールに落とす) */
export const pickBossWord = (difficulty: DifficultyLevel, locale: string, rng: Rng): string => {
  // 超ランダム: 全言語プールからランダムに 1 言語選ぶ
  const poolLocale =
    locale === 'random'
      ? Object.keys(BOSS_WORD_POOLS)[Math.floor(rng() * Object.keys(BOSS_WORD_POOLS).length)]
      : locale
  const pool =
    BOSS_WORD_POOLS[poolLocale]?.[difficulty] ??
    BOSS_WORD_POOLS[FALLBACK_LOCALE][difficulty] ??
    JA_BOSS_WORDS_POPULAR
  return pool[Math.floor(rng() * pool.length)]
}
