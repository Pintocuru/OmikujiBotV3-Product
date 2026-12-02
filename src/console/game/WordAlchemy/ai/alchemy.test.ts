// products/src/console/game/WordAlchemy/ai/alchemy.test.ts
import { describe, expect, it } from 'vitest'
import { POT_KEYS, potMap } from '../maps/WordAlchemyPotMap'
import { ALCHEMY_NAME_MAX, PRESSURE_POT_NAME_LENGTH } from '../scripts/wordAlchemyConstants'
import { resolveBrewPot } from '../scripts/potRules'
import { splitWords } from '../scripts/words'
import { AlchemyRateLimitError, runAlchemy } from './alchemy'
import { buildPrompt } from './buildPrompt'
import { mockAlchemy } from './mockAlchemy'
import { validateResult } from './validateResult'

const M = ['カレーは辛', 'の空気清浄', 'せすぴん']
const json = (n: string, c = 'A', k = '赤') => JSON.stringify({ c, k, n })
/** 決まった列を繰り返す乱数 */
const seq = (...values: number[]) => {
  let i = 0
  return () => values[i++ % values.length]
}

describe('resolveBrewPot', () => {
  it('闇鍋以外は、そのまま', () => {
    for (const pot of POT_KEYS.filter((key) => !potMap[key].random)) expect(resolveBrewPot(pot, () => 0.5)).toBe(pot)
  })
  it('闇鍋は、闇鍋自身を除く全ての鍋から引く', () => {
    const others = POT_KEYS.filter((key) => !potMap[key].random)
    expect(resolveBrewPot('yami', () => 0)).toBe(others[0])
    expect(resolveBrewPot('yami', () => 0.999999)).toBe(others[others.length - 1])
    for (let i = 0; i < 100; i++) expect(resolveBrewPot('yami')).not.toBe('yami')
  })
  it('どの鍋も見た目の色を持ち、闇鍋は、ほかの鍋と色が重ならない', () => {
    const hex = /^#[0-9a-f]{6}$/
    for (const key of POT_KEYS) {
      expect(potMap[key].look.body).toMatch(hex)
      expect(potMap[key].look.liquid).toMatch(hex)
    }
    const bodies = POT_KEYS.map((key) => potMap[key].look.body)
    expect(new Set(bodies).size).toBe(POT_KEYS.length)
  })
  it('鍋は 8 種で、闇鍋以外は指示文を持つ (圧力鍋だけ名前の長さを指示する)', () => {
    expect(POT_KEYS).toHaveLength(8)
    for (const key of POT_KEYS.filter((k) => !potMap[k].random)) expect(potMap[key].instruction).not.toBe('')
    expect(potMap.pressure.instruction).toContain('6文字以内')
    expect(potMap.mizutaki.instruction).not.toMatch(/文字以内/)
  })
})

describe('validateResult', () => {
  it('コードフェンス・前後の文があっても読める', () => {
    const fenced = '```json\n' + json('ぴんせす') + '\n```'
    expect(validateResult(fenced).ok).toBe(true)
    expect(validateResult('どうぞ: ' + json('ぴんせす') + ' 以上').ok).toBe(true)
  })
  it('JSON でない・分類が不正・名前がない/空は失敗', () => {
    expect(validateResult('できました').ok).toBe(false)
    expect(validateResult(json('せす', 'E')).ok).toBe(false)
    expect(validateResult('{"c":"A","k":"赤"}').ok).toBe(false)
    expect(validateResult(json('')).ok).toBe(false)
  })
  it('名前の文字は検証しない。長すぎる名前は、上限 (ALCHEMY_NAME_MAX) に切り落とす', () => {
    expect(validateResult(json('ねこ'))).toMatchObject({ ok: true, result: { n: 'ねこ' } })
    const long = 'あ'.repeat(40)
    expect(validateResult(json(long))).toEqual({
      ok: true,
      result: { c: 'A', k: '赤', n: 'あ'.repeat(ALCHEMY_NAME_MAX) },
    })
    // 圧力鍋の 6 文字も、指示文で伝えるだけ。超えても失敗にはしない
    expect(validateResult(json('あ'.repeat(PRESSURE_POT_NAME_LENGTH + 1))).ok).toBe(true)
  })
  it('パレット外の色は、ランダムで置き換える', () => {
    const checked = validateResult(json('せす', 'B', '虹'), seq(0))
    expect(checked).toEqual({ ok: true, result: { c: 'B', k: '赤', n: 'せす' } })
  })
})

describe('buildPrompt', () => {
  it('材料は JSON 配列で、コメントの引用符やカンマで壊れない', () => {
    const prompt = buildPrompt(['a,"b"', 'c', 'd'], 'pressure')
    expect(prompt).toContain('材料:["a,\\"b\\"","c","d"]')
    expect(prompt).toContain('6文字以内')
    expect(prompt).toContain('出力JSONのみ:{"n":"名前","c":"A|B|C|D","k":"色"}')
  })
  it('鍋の表示名は送らず、指示文だけを送る。名前の長さの共通の行もない', () => {
    for (const key of POT_KEYS.filter((k) => !potMap[k].random)) {
      const prompt = buildPrompt(M, key)
      expect(prompt).not.toContain(potMap[key].label)
      expect(prompt).toContain(potMap[key].instruction)
    }
    expect(buildPrompt(M, 'chuka')).not.toContain('12')
  })
})

describe('mockAlchemy', () => {
  it('どの鍋でも、どんな材料でも、結果は検証を通る', () => {
    const materialSets = [
      M,
      ['wwwww', 'wwwww', 'wwwww'],
      ['ガギグゲゴ', 'ぱぴぷぺぽ', 'あ'],
      ['😀😀', '12345', '!?・!?'],
    ]
    for (const pot of POT_KEYS) {
      for (const materials of materialSets) {
        for (let i = 0; i < 50; i++) {
          const result = mockAlchemy(materials, pot)
          expect(result.n, `${pot} ${materials}`).not.toBe('')
          expect(validateResult(JSON.stringify(result)).ok, `${pot} ${materials} ${result.n}`).toBe(true)
        }
      }
    }
  })
  it('圧力鍋だけ短く (最大 6 文字)、ほかの鍋は材料の半分以上', () => {
    const materials = ['あいうえお', 'かきくけこ', 'さしすせそ']
    for (let i = 0; i < 50; i++) {
      expect(Array.from(mockAlchemy(materials, 'pressure').n).length).toBeLessThanOrEqual(6)
      expect(Array.from(mockAlchemy(materials, 'mizutaki').n).length).toBeGreaterThanOrEqual(8)
    }
  })
})

describe('runAlchemy', () => {
  it('client がなければ Mock', async () => {
    const outcome = await runAlchemy(M, 'pressure', null)
    expect(outcome).toMatchObject({ source: 'mock', rateLimited: false })
  })
  it('検証に通れば AI の結果。失敗したら 2 回までやり直す', async () => {
    let calls = 0
    const client = { complete: async () => (++calls < 3 ? '壊れた' : json('せす')) }
    const outcome = await runAlchemy(['せすぴん'], 'pressure', client)
    expect(outcome.source).toBe('ai')
    expect(calls).toBe(3)
  })
  it('やり直しでも、同じプロンプト (同じ鍋の指示) を使う', async () => {
    const prompts: string[] = []
    const client = {
      complete: async (prompt: string) => {
        prompts.push(prompt)
        return '壊れた'
      },
    }
    await runAlchemy(M, 'witch', client)
    expect(prompts).toHaveLength(3)
    expect(new Set(prompts).size).toBe(1)
  })
  it('3 回とも失敗したら Mock', async () => {
    let calls = 0
    const client = { complete: async () => (++calls, 'だめ') }
    expect((await runAlchemy(M, 'pressure', client)).source).toBe('mock')
    expect(calls).toBe(3)
  })
  it('429 は、やり直さず Mock にして、上限超過を知らせる。通信の失敗も Mock', async () => {
    let calls = 0
    const limited = {
      complete: async () => {
        calls++
        throw new AlchemyRateLimitError()
      },
    }
    expect(await runAlchemy(M, 'pressure', limited)).toMatchObject({ source: 'mock', rateLimited: true })
    expect(calls).toBe(1)
    const broken = {
      complete: async () => {
        throw new Error('network')
      },
    }
    expect(await runAlchemy(M, 'pressure', broken)).toMatchObject({ source: 'mock', rateLimited: false })
  })
})

describe('splitWords', () => {
  it('5 文字ずつ・最大 5 個・空白だけなら空', () => {
    expect(splitWords('あいうえおかきく')).toEqual(['あいうえお', 'かきく'])
    expect(splitWords('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほ')).toHaveLength(5)
    expect(splitWords('  \n ')).toEqual([])
  })
})
