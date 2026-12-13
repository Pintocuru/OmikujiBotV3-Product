// products/src/i18n/console/reactionRescue.test.ts
import { describe, expect, it } from 'vitest'
import { reactionRescue as ja } from './ja/reactionRescue'
import { reactionRescue as en } from './en/reactionRescue'

type Tree = { [key: string]: unknown }
const isTree = (value: unknown): value is Tree => typeof value === 'object' && value !== null && !Array.isArray(value)
const flatten = (tree: Tree, prefix = ''): Record<string, unknown> =>
  Object.entries(tree).reduce<Record<string, unknown>>((acc, [key, value]) => {
    const path = prefix ? prefix + '.' + key : key
    return Object.assign(acc, isTree(value) ? flatten(value, path) : { [path]: value })
  }, {})

describe('reactionRescue locale messages', () => {
  const jaMessages = flatten(ja)
  const enMessages = flatten(en)

  it('ja と en のキー構造が一致する', () => {
    expect(Object.keys(enMessages).sort()).toEqual(Object.keys(jaMessages).sort())
  })

  it.each(['ja', 'en'] as const)('%s の文言は空でない文字列', (locale) => {
    for (const [key, value] of Object.entries(locale === 'ja' ? jaMessages : enMessages)) {
      expect(typeof value, key).toBe('string')
      expect((value as string).trim(), key).not.toBe('')
    }
  })
})
