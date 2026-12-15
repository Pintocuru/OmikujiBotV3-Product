// products/src/console/game/OshikuraChain/scripts/autoWords/index.ts
// オートモード専用ワードの選択。言語ごとのプールを持ち、該当言語がなければ ja に落とす
import type { Rng } from '../../../common/rng'
import { EN_AUTO_WORD_STAGES } from './en'
import { JA_AUTO_WORD_STAGES, type AutoWordStage } from './ja'
import { KO_AUTO_WORD_STAGES } from './ko'
import { TH_AUTO_WORD_STAGES } from './th'
import { ZH_CN_AUTO_WORD_STAGES } from './zh-CN'
import { ZH_TW_AUTO_WORD_STAGES } from './zh-TW'
import { ID_AUTO_WORD_STAGES } from './id'
import { VI_AUTO_WORD_STAGES } from './vi'
import { ES_AUTO_WORD_STAGES } from './es'
import { PT_AUTO_WORD_STAGES } from './pt'
import { FIL_AUTO_WORD_STAGES } from './fil'
import { MS_AUTO_WORD_STAGES } from './ms'
import { AR_AUTO_WORD_STAGES } from './ar'
import { HI_AUTO_WORD_STAGES } from './hi'
import { TR_AUTO_WORD_STAGES } from './tr'
import { RU_AUTO_WORD_STAGES } from './ru'
import { DE_AUTO_WORD_STAGES } from './de'
import { FR_AUTO_WORD_STAGES } from './fr'
import { UK_AUTO_WORD_STAGES } from './uk'
import { BN_AUTO_WORD_STAGES } from './bn'
import { UR_AUTO_WORD_STAGES } from './ur'
import { IT_AUTO_WORD_STAGES } from './it'
import { PL_AUTO_WORD_STAGES } from './pl'

/** 言語ごとのワードプール。言語を足すときは、ここに 1 行追加する */
const AUTO_WORD_POOLS: Record<string, AutoWordStage[]> = {
  ja: JA_AUTO_WORD_STAGES,
  en: EN_AUTO_WORD_STAGES,
  ko: KO_AUTO_WORD_STAGES,
  'zh-TW': ZH_TW_AUTO_WORD_STAGES,
  'zh-CN': ZH_CN_AUTO_WORD_STAGES,
  th: TH_AUTO_WORD_STAGES,
  id: ID_AUTO_WORD_STAGES,
  vi: VI_AUTO_WORD_STAGES,
  es: ES_AUTO_WORD_STAGES,
  pt: PT_AUTO_WORD_STAGES,
  fil: FIL_AUTO_WORD_STAGES,
  ms: MS_AUTO_WORD_STAGES,
  ar: AR_AUTO_WORD_STAGES,
  hi: HI_AUTO_WORD_STAGES,
  tr: TR_AUTO_WORD_STAGES,
  ru: RU_AUTO_WORD_STAGES,
  de: DE_AUTO_WORD_STAGES,
  fr: FR_AUTO_WORD_STAGES,
  uk: UK_AUTO_WORD_STAGES,
  bn: BN_AUTO_WORD_STAGES,
  ur: UR_AUTO_WORD_STAGES,
  it: IT_AUTO_WORD_STAGES,
  pl: PL_AUTO_WORD_STAGES,
}

const FALLBACK_LOCALE = 'ja'

/** 段階の重み (段階の順)。新しい段階の語が出やすいよう、後ろほど重くする */
export const AUTO_WORD_STAGE_WEIGHTS = [1, 2, 3] as const

const stageWeight = (stageIndex: number): number =>
  AUTO_WORD_STAGE_WEIGHTS[Math.min(stageIndex, AUTO_WORD_STAGE_WEIGHTS.length - 1)]

/** 解放済みの段階の語から、重み付きで 1 語選ぶ */
export const pickAutoWord = (elapsedSeconds: number, locale: string, rng: Rng): string => {
  // 超ランダム: 全言語プールからランダムに 1 言語選ぶ
  const poolLocale =
    locale === 'random' ? Object.keys(AUTO_WORD_POOLS)[Math.floor(rng() * Object.keys(AUTO_WORD_POOLS).length)] : locale
  const stages = AUTO_WORD_POOLS[poolLocale] ?? AUTO_WORD_POOLS[FALLBACK_LOCALE]
  const unlocked = stages.filter((stage) => elapsedSeconds >= stage.fromSeconds)
  const available = unlocked.length ? unlocked : stages.slice(0, 1)
  const totalWeight = available.reduce((sum, stage, index) => sum + stageWeight(index) * stage.words.length, 0)
  let roll = rng() * totalWeight
  for (const [index, stage] of available.entries()) {
    roll -= stageWeight(index) * stage.words.length
    if (roll < 0) return stage.words[Math.floor(rng() * stage.words.length)]
  }
  const last = available[available.length - 1]
  return last.words[Math.floor(rng() * last.words.length)]
}
