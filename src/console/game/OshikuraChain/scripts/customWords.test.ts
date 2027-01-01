// products/src/console/game/OshikuraChain/scripts/customWords.test.ts
import { describe, expect, it } from 'vitest'
import { createRng } from '../../common/rng'
import { setGameLanguage, useGameI18n } from '../i18n'
import { createDefaultConfig, createConfigForDifficulty, parseConfig, sanitizeConfig } from './oshikuraChainConfig'
import { advance, createGame, type SpawnRequest } from './oshikuraChainEngine'
import { CUSTOM_WORDS_EXAMPLE, parseCustomWords, pickCustomWord } from './customWords'
import { normalizeGameLanguageSelection } from './gameLanguage'

const parsed = (data: unknown) => {
  const result = parseCustomWords(JSON.stringify(data))
  if (!result.ok) throw new Error(result.error)
  return result
}

describe('parseCustomWords', () => {
  it('配列の短縮形を読み、bossWords は null になる', () => {
    const { set } = parsed(['草', 'それは 無理'])
    expect(set).toEqual({ name: null, words: ['草', 'それは無理'], bossWords: null })
    expect(set.words).toContain(pickCustomWord(set, 'boss', createRng(1)))
  })

  it('6 文字に切り、使えない語と重複を数える', () => {
    const result = parsed({ words: ['あいうえおかき', 'あいうえおか', '！？', ' ', '👨‍👩‍👧a'] })
    expect(result.set.words).toEqual(['あいうえおか', '👨‍👩‍👧a'])
    expect(result).toMatchObject({ truncated: 1, removed: 3 })
  })

  it('上限を超えた語は取り込まない', () => {
    const result = parsed(Array.from({ length: 205 }, (_, i) => `語${i}`))
    expect(result.set.words).toHaveLength(200)
    expect(result.removed).toBe(5)
  })

  it('例は切られずに読める', () => {
    expect(parseCustomWords(CUSTOM_WORDS_EXAMPLE)).toMatchObject({ ok: true, truncated: 0, removed: 0 })
  })

  it.each(['{', 'null', '{"words":"草"}', '{"words":[1]}', '["！"]', '{"name":1,"words":["草"]}'])(
    '不正な入力は理由を返す: %s',
    (text) => {
      expect(parseCustomWords(text)).toMatchObject({ ok: false })
    }
  )
})

describe('カスタム選択の言語と設定', () => {
  const customWords = { name: null, words: ['ありがとう'], bossWords: null }

  it('UI の言語は変わらない', () => {
    setGameLanguage('en')
    setGameLanguage('custom')
    expect(normalizeGameLanguageSelection('custom')).toBe('custom')
    expect(useGameI18n().locale.value).toBe('en')
    setGameLanguage('ja')
  })

  it('保存と難易度変更で語録集が残る', () => {
    expect(parseConfig({ language: 'custom', customWords }).config).toMatchObject({ language: 'custom', customWords })
    expect(sanitizeConfig({ difficulty: 3, language: 'custom', customWords }).customWords).toEqual(customWords)
    expect(parseConfig({ difficulty: 3 })).toMatchObject({ error: null, config: { customWords: null } })
  })

  it('語録集がない custom はエラーにして未保存扱いにする', () => {
    const result = parseConfig({ language: 'custom' })
    expect(result.error).toBeTruthy()
    expect(result.config.language).toBeNull()
  })
})

describe('カスタムワードの降下', () => {
  const base: SpawnRequest = { atSeconds: 0, userId: 'u', userName: 'u', profileImage: '', isFirst: false }
  const dropped = (comment: string, singleWord: boolean) => {
    const config = createDefaultConfig()
    const request = { ...base, comment, singleWord }
    return advance(createGame(config), config, 0.05, undefined, [request], createRng(1), 10, 'custom', 'ja').state.words
  }

  it('1 語は 1 札で、記号は落ちる', () => {
    expect(dropped('語録の大洪水！', true).map((w) => w.text)).toEqual(['語録の大洪水'])
    expect(dropped('語録の大洪水', false)).toHaveLength(2)
  })

  it('ボスラッシュは bossWords から選ぶ', () => {
    const config = createConfigForDifficulty(3, 'endurance', 'auto', 'custom', {
      name: null,
      words: ['ありがとう'],
      bossWords: ['ボス'],
    })
    let state = createGame(config)
    for (const atSeconds of [60, 65]) {
      state = { ...state, elapsed: atSeconds, timeLeft: 300, multiplierResetAt: atSeconds }
      const request = { ...base, atSeconds, comment: 'ありがとう', singleWord: true }
      state = advance(state, config, atSeconds + 1, undefined, [request], createRng(1), 100, 'custom', 'ja').state
    }
    const boss = state.words.filter((w) => w.source === 'boss')
    expect(boss.length).toBeGreaterThan(0)
    expect(boss.every((w) => w.text === 'ボス')).toBe(true)
  })
})
