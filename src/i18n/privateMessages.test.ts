// products/src/i18n/privateMessages.test.ts
import { describe, expect, it } from 'vitest'
import * as maps from './editor/ja/maps'
import * as ui from './ui/ja'
import { privateMessages } from './index'

type MessageObject = Record<string, unknown>
const isPlainObject = (value: unknown): value is MessageObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

describe('Product editor i18n message modules', () => {
  it.each([
    ['editor maps', maps],
    ['ui', ui],
  ])('%s exports plain Japanese message objects only', (_name, module) => {
    expect(Object.keys(module).length).toBeGreaterThan(0)
    for (const [name, messages] of Object.entries(module)) {
      expect(isPlainObject(messages), name).toBe(true)
      expect('ja' in (messages as MessageObject), name).toBe(false)
      expect('en' in (messages as MessageObject), name).toBe(false)
    }
  })

  it('registers private editor messages as LocaleMessages[]', () => {
    expect(Array.isArray(privateMessages)).toBe(true)
    expect(privateMessages).toHaveLength(2)
    for (const messages of privateMessages) {
      expect(Object.keys(messages)).toEqual(['ja'])
      expect(isPlainObject(messages.ja)).toBe(true)
    }
  })
})
