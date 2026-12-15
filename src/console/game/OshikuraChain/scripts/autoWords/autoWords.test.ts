// products/src/console/game/OshikuraChain/scripts/autoWords/autoWords.test.ts
import { describe, expect, it } from 'vitest'
import { createRng } from '../../../common/rng'
import { pickAutoWord } from './index'
import { EN_AUTO_WORD_STAGES } from './en'
import { JA_AUTO_WORD_STAGES } from './ja'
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
import { pickBossWord } from '../bossWords'

const stageWords = (index: number) => new Set(JA_AUTO_WORD_STAGES[index].words)

describe('JA_AUTO_WORD_STAGES', () => {
  it('段階は 0 / 300 / 600 秒からで、各段階 30〜40 語', () => {
    expect(JA_AUTO_WORD_STAGES.map((s) => s.fromSeconds)).toEqual([0, 300, 600])
    for (const stage of JA_AUTO_WORD_STAGES) {
      expect(stage.words.length).toBeGreaterThanOrEqual(30)
      expect(stage.words.length).toBeLessThanOrEqual(40)
    }
  })

  it('各語は記号を除いて 5 文字以内で、重複しない', () => {
    const all = JA_AUTO_WORD_STAGES.flatMap((s) => s.words)
    expect(new Set(all).size).toBe(all.length)
    for (const word of all) {
      const letters = Array.from(word).filter((ch) => /[\p{L}\p{N}]/u.test(ch))
      expect(letters.length, word).toBeLessThanOrEqual(5)
      expect(letters.length, word).toBeGreaterThan(0)
    }
  })
})

describe('pickAutoWord', () => {
  it('解放前の段階の語は出ない', () => {
    const rng = createRng(1)
    const early = stageWords(0)
    for (let i = 0; i < 200; i++) expect(early.has(pickAutoWord(0, 'ja', rng))).toBe(true)
    const mid = new Set([...stageWords(0), ...stageWords(1)])
    for (let i = 0; i < 200; i++) expect(mid.has(pickAutoWord(300, 'ja', rng))).toBe(true)
  })

  it('600 秒以降は終盤の語も出て、新しい段階が出やすい', () => {
    const rng = createRng(2)
    const counts = [0, 0, 0]
    const sets = [stageWords(0), stageWords(1), stageWords(2)]
    for (let i = 0; i < 3000; i++) {
      const word = pickAutoWord(600, 'ja', rng)
      counts[sets.findIndex((s) => s.has(word))]++
    }
    expect(counts[2]).toBeGreaterThan(counts[1])
    expect(counts[1]).toBeGreaterThan(counts[0])
  })

  it('該当言語がなければ ja に落とす', () => {
    const rng = createRng(3)
    const all = new Set(JA_AUTO_WORD_STAGES.flatMap((s) => s.words))
    for (let i = 0; i < 100; i++) expect(all.has(pickAutoWord(600, 'sv', rng))).toBe(true)
  })
})

describe('EN / KO / ZH / TH / ID / VI / ES / PT / FIL / MS / AR_AUTO_WORD_STAGES', () => {
  it.each([
    ['en', EN_AUTO_WORD_STAGES, 6],
    ['ko', KO_AUTO_WORD_STAGES, 5],
    ['zh-TW', ZH_TW_AUTO_WORD_STAGES, 5],
    ['zh-CN', ZH_CN_AUTO_WORD_STAGES, 5],
    ['th', TH_AUTO_WORD_STAGES, 6],
    ['id', ID_AUTO_WORD_STAGES, 6],
    ['vi', VI_AUTO_WORD_STAGES, 6],
    ['es', ES_AUTO_WORD_STAGES, 6],
    ['pt', PT_AUTO_WORD_STAGES, 6],
    ['fil', FIL_AUTO_WORD_STAGES, 6],
    ['ms', MS_AUTO_WORD_STAGES, 6],
    ['ar', AR_AUTO_WORD_STAGES, 6],
    ['hi', HI_AUTO_WORD_STAGES, 10],
    ['tr', TR_AUTO_WORD_STAGES, 10],
    ['ru', RU_AUTO_WORD_STAGES, 10],
    ['de', DE_AUTO_WORD_STAGES, 10],
    ['fr', FR_AUTO_WORD_STAGES, 10],
    ['uk', UK_AUTO_WORD_STAGES, 10],
    ['bn', BN_AUTO_WORD_STAGES, 10],
    ['ur', UR_AUTO_WORD_STAGES, 10],
    ['it', IT_AUTO_WORD_STAGES, 10],
    ['pl', PL_AUTO_WORD_STAGES, 10],
  ] as const)('%s: 段階は 0 / 300 / 600 秒、各段階 30〜40 語、重複なし、文字数上限内', (locale, stages, maxLetters) => {
    expect(stages.map((s) => s.fromSeconds)).toEqual([0, 300, 600])
    for (const stage of stages) {
      expect(stage.words.length).toBeGreaterThanOrEqual(30)
      expect(stage.words.length).toBeLessThanOrEqual(40)
    }
    const all = stages.flatMap((s) => s.words)
    expect(new Set(all).size).toBe(all.length)
    for (const word of all) {
      const letters = Array.from(word).filter((ch) => /[\p{L}\p{N}]/u.test(ch))
      expect(letters.length, word).toBeLessThanOrEqual(maxLetters)
      expect(letters.length, word).toBeGreaterThan(0)
    }
    const rng = createRng(4)
    const set = new Set(all)
    for (let i = 0; i < 100; i++) expect(set.has(pickAutoWord(600, locale, rng))).toBe(true)
  })
})

describe('超ランダム (random)', () => {
  it('autoWords: 複数言語の語が出る', () => {
    const rng = createRng(5)
    const ja = new Set(JA_AUTO_WORD_STAGES.flatMap((s) => s.words))
    const en = new Set(EN_AUTO_WORD_STAGES.flatMap((s) => s.words))
    const ar = new Set(AR_AUTO_WORD_STAGES.flatMap((s) => s.words))
    let jaCount = 0
    let enCount = 0
    let arCount = 0
    for (let i = 0; i < 2000; i++) {
      const word = pickAutoWord(600, 'random', rng)
      if (ja.has(word)) jaCount++
      if (en.has(word)) enCount++
      if (ar.has(word)) arCount++
    }
    expect(jaCount).toBeGreaterThan(0)
    expect(enCount).toBeGreaterThan(0)
    expect(arCount).toBeGreaterThan(0)
  })

  it('bossWords: 複数言語の語が出る', () => {
    const rng = createRng(6)
    const words = new Set<string>()
    for (let i = 0; i < 500; i++) words.add(pickBossWord(2, 'random', rng))
    // 1 言語分は 20 語なので、それを超えれば複数言語から出ている
    expect(words.size).toBeGreaterThan(20)
  })
})
