// products/src/i18n/console/contestRank.test.ts
import { describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import { contestRank as ja } from './ja/contestRank'
import { contestRank as en } from './en/contestRank'

type Tree = { [key: string]: unknown }
const isTree = (value: unknown): value is Tree => typeof value === 'object' && value !== null && !Array.isArray(value)

const flatten = (tree: Tree, prefix = ''): Record<string, unknown> =>
  Object.entries(tree).reduce<Record<string, unknown>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return Object.assign(acc, isTree(value) ? flatten(value, path) : { [path]: value })
  }, {})

const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

describe('ContestRank console 辞書', () => {
  const jaMessages = flatten(ja)
  const enMessages = flatten(en)

  it('ja と en のキー構造が一致する', () => {
    expect(Object.keys(enMessages).sort()).toEqual(Object.keys(jaMessages).sort())
  })

  it.each(['ja', 'en'] as const)('%s の文言は空でない文字列', (locale) => {
    const messages = locale === 'ja' ? jaMessages : enMessages
    for (const [key, value] of Object.entries(messages)) {
      expect(typeof value, key).toBe('string')
      expect((value as string).trim(), key).not.toBe('')
    }
  })

  it('名前付きプレースホルダが ja と en で一致する', () => {
    for (const [key, value] of Object.entries(jaMessages)) {
      const names = placeholders(value as string)
      expect(
        names.some((name) => /^\d+$/.test(name)),
        key
      ).toBe(false)
      expect(placeholders(enMessages[key] as string), key).toEqual(names)
    }
  })

  it.each(['ja', 'en'] as const)('%s の全メッセージが vue-i18n でコンパイルできる', (locale) => {
    const messages = locale === 'ja' ? jaMessages : enMessages
    const i18n = createI18n({ legacy: false, locale, messages: { [locale]: locale === 'ja' ? ja : en } })
    for (const [key, value] of Object.entries(messages)) {
      const values = Object.fromEntries(placeholders(value as string).map((name) => [name, 'x']))
      expect(() => i18n.global.t(key, values), key).not.toThrow()
    }
  })

  it('pasteHint の JSON 例がそのまま表示される', () => {
    const i18n = createI18n({ legacy: false, locale: 'ja', messages: { ja, en } })
    expect(i18n.global.t('quiz.pasteHint')).toContain('{"name":"セット名","problems":[{')
    i18n.global.locale.value = 'en'
    expect(i18n.global.t('quiz.pasteHint')).toContain('{"name":"Set name","problems":[{')
  })
})
