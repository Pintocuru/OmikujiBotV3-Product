// products/src/i18n/console/consoleViews.test.ts
import { describe, expect, it } from 'vitest'
import { consoleViews as ja } from './ja/consoleViews'
import { consoleViews as en } from './en/consoleViews'

type Tree = { [key: string]: unknown }
const isTree = (value: unknown): value is Tree => typeof value === 'object' && value !== null && !Array.isArray(value)

const flatten = (tree: Tree, prefix = ''): Record<string, unknown> =>
  Object.entries(tree).reduce<Record<string, unknown>>((acc, [key, value]) => {
    const path = prefix ? prefix + '.' + key : key
    return Object.assign(acc, isTree(value) ? flatten(value, path) : { [path]: value })
  }, {})

const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

describe('Console views locale messages', () => {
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
})
