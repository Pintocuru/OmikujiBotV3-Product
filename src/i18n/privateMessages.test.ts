// products/src/i18n/privateMessages.test.ts
import { describe, expect, it } from 'vitest'
import * as mapsJa from './editor/ja/maps'
import * as mapsEn from './editor/en/maps'
import * as uiJa from './ui/ja'
import * as uiEn from './ui/en'
import { privateMessages } from './index'

type MessageObject = Record<string, unknown>
const isPlainObject = (value: unknown): value is MessageObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

// ja / en のリーフキーを "a.b.c" 形式で集める
const collectLeafKeys = (value: unknown, prefix = ''): string[] => {
  if (!isPlainObject(value)) return [prefix]
  return Object.entries(value).flatMap(([key, child]) => collectLeafKeys(child, prefix ? `${prefix}.${key}` : key))
}

// 値が ja と同一文字列のまま残っていることを許容するキー (理由付き)
const identicalValueAllowList: Record<string, string> = {
  'uiMapMessages.mapText.uiLayout.greedyChocolate.label': '固有名詞 (Greedy Chocolate)',
  'uiMapMessages.mapText.uiLayout.cookieCounterPetit.label': '固有名詞 (CookieCounter Petit)',
  'scenarioMapMessages.mapText.gameParams.DwarfBomb.mode.options.tnt': '固有名詞 (TNT)',
}

describe('Product editor i18n message modules', () => {
  it.each([
    ['editor maps (ja)', mapsJa],
    ['editor maps (en)', mapsEn],
    ['ui (ja)', uiJa],
    ['ui (en)', uiEn],
  ])('%s exports plain message objects only', (_name, module) => {
    expect(Object.keys(module).length).toBeGreaterThan(0)
    for (const [name, messages] of Object.entries(module)) {
      expect(isPlainObject(messages), name).toBe(true)
      expect('ja' in (messages as MessageObject), name).toBe(false)
      expect('en' in (messages as MessageObject), name).toBe(false)
    }
  })

  it('registers private editor messages as LocaleMessages[] with ja/en', () => {
    expect(Array.isArray(privateMessages)).toBe(true)
    expect(privateMessages).toHaveLength(2)
    for (const messages of privateMessages) {
      expect(Object.keys(messages).sort()).toEqual(['en', 'ja'])
      expect(isPlainObject(messages.ja)).toBe(true)
      expect(isPlainObject(messages.en)).toBe(true)
    }
  })

  it('has identical key sets for ja and en', () => {
    for (const [name, ja, en] of [
      ['editor maps', mapsJa, mapsEn],
      ['ui', uiJa, uiEn],
    ] as const) {
      const jaKeys = collectLeafKeys(ja)
      const enKeys = collectLeafKeys(en)
      expect(enKeys, name).toHaveLength(jaKeys.length)
      expect([...enKeys].sort(), name).toEqual([...jaKeys].sort())
    }
  })

  it('does not leave ja values untranslated in en (except the allow list)', () => {
    const flatten = (value: unknown, prefix = ''): Record<string, string> => {
      if (!isPlainObject(value)) return { [prefix]: String(value) }
      return Object.assign(
        {},
        ...Object.entries(value).map(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key))
      )
    }
    for (const [name, ja, en] of [
      ['editor maps', mapsJa, mapsEn],
      ['ui', uiJa, uiEn],
    ] as const) {
      const jaFlat = flatten(ja)
      const enFlat = flatten(en)
      const identical = Object.keys(jaFlat).filter((key) => jaFlat[key] === enFlat[key])
      const unexpected = identical.filter((key) => !(key in identicalValueAllowList))
      expect(unexpected, name).toEqual([])
      for (const key of Object.keys(identicalValueAllowList)) {
        if (key in jaFlat) expect(jaFlat[key] === enFlat[key], key).toBe(true)
      }
    }
  })
})
