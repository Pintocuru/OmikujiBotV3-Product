// products/src/console/game/OshikuraChain/i18n/gameMessages.test.ts
import { describe, expect, it } from 'vitest'
import { GAME_LANGUAGES } from '../scripts/gameLanguage'
import { gameMessages, resolveInitialGameLanguage, setGameLanguage, useGameI18n } from './index'

type Tree = { [key: string]: unknown }
const isTree = (value: unknown): value is Tree => typeof value === 'object' && value !== null && !Array.isArray(value)

const flatten = (tree: Tree, prefix = ''): Record<string, unknown> =>
  Object.entries(tree).reduce<Record<string, unknown>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return Object.assign(acc, isTree(value) ? flatten(value, path) : { [path]: value })
  }, {})

const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

const messagesOf = (locale: (typeof GAME_LANGUAGES)[number]) => flatten(gameMessages[locale].oshikuraChain)

describe('OshikuraChain ゲーム専用辞書', () => {
  const jaMessages = messagesOf('ja')

  it.each(GAME_LANGUAGES)('%s のキー構造が ja と一致する', (locale) => {
    expect(Object.keys(messagesOf(locale)).sort()).toEqual(Object.keys(jaMessages).sort())
  })

  it.each(GAME_LANGUAGES)('%s の文言は空でない文字列', (locale) => {
    for (const [key, value] of Object.entries(messagesOf(locale))) {
      expect(typeof value, key).toBe('string')
      expect((value as string).trim(), key).not.toBe('')
    }
  })

  it.each(GAME_LANGUAGES)('%s の名前付きプレースホルダが ja と一致する', (locale) => {
    const messages = messagesOf(locale)
    for (const [key, value] of Object.entries(jaMessages)) {
      const names = placeholders(value as string)
      expect(
        names.some((name) => /^\d+$/.test(name)),
        key
      ).toBe(false)
      expect(placeholders(messages[key] as string), key).toEqual(names)
    }
  })
})

describe('ゲーム内言語の切替', () => {
  it('初期言語: 保存済み > コンソール locale > ja。別名は正規化する', () => {
    expect(resolveInitialGameLanguage('ko', 'en')).toBe('ko')
    expect(resolveInitialGameLanguage(null, 'en')).toBe('en')
    expect(resolveInitialGameLanguage(null, 'fr')).toBe('ja')
    expect(resolveInitialGameLanguage('zh-Hant', 'ja')).toBe('zh-TW')
    expect(resolveInitialGameLanguage('zh-Hans', 'ja')).toBe('zh-CN')
    expect(resolveInitialGameLanguage('random', 'en')).toBe('random')
  })

  it('言語を切り替えると文言が切り替わる', () => {
    const { t, locale } = useGameI18n()
    setGameLanguage('ja')
    expect(t('oshikuraChain.menu.howToTitle')).toBe('遊び方')
    setGameLanguage('ko')
    expect(locale.value).toBe('ko')
    expect(t('oshikuraChain.menu.howToTitle')).not.toBe('遊び方')
    setGameLanguage('ja')
  })

  it('超ランダムでは UI 文言は直前の言語のまま、選択だけが random になる', () => {
    const { t, locale, selection } = useGameI18n()
    setGameLanguage('ko')
    const koTitle = t('oshikuraChain.menu.howToTitle')
    setGameLanguage('random')
    expect(selection.value).toBe('random')
    expect(locale.value).toBe('ko')
    expect(t('oshikuraChain.menu.howToTitle')).toBe(koTitle)
    setGameLanguage('ja')
  })
})
