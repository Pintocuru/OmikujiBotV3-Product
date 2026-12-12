// products/src/console/game/OshikuraChain/scripts/wordSplit.test.ts
import { describe, expect, it } from 'vitest'
import { splitWords } from './wordSplit'

const charCount = (text: string) => Array.from(text).length

describe('splitWords', () => {
  it('記号だけの断片を作らない', () => {
    expect(splitWords('こんにちはー！', 'ja')).toEqual(['こんにちはー'])
    expect(splitWords('すごい！すごい！', 'ja')).toEqual(['すごい', 'すごい'])
    expect(splitWords('！！！', 'ja')).toEqual([])
    expect(splitWords('👏👏👏', 'ja')).toEqual([])
  })

  it('言葉の切れ目で分けて、目安の文字数に詰める', () => {
    expect(splitWords('ありがとうございます！', 'ja')).toEqual(['ありがとう', 'ございます'])
    expect(splitWords('今日も来ました', 'ja')).toEqual(['今日も来ま', 'した'])
    expect(splitWords('めっちゃ面白かったwww', 'ja')).toEqual(['めっちゃ', '面白かった', 'www'])
  })

  it('コメント全体が 1 文字のときは、そのまま 1 札にする', () => {
    expect(splitWords('草', 'ja')).toEqual(['草'])
    expect(splitWords('a', 'en')).toEqual(['a'])
  })

  it('1 文字だけの札を残さない', () => {
    // 6 文字のコメントは、5 文字 + 1 文字にならず 6 文字の 1 札に吸収される
    expect(splitWords('あいうえおか', 'ja')).toEqual(['あいうえおか'])
    for (const text of ['あいうえおかきくけこさしすせそ', '初見です！よろしくお願いします']) {
      const items = splitWords(text, 'ja')
      expect(items.length, text).toBeGreaterThan(1)
      for (const item of items) expect(charCount(item), `${text}: ${item}`).toBeGreaterThan(1)
    }
  })

  it('札の長さが 6 文字を超えない', () => {
    const texts = [
      '今日はいい天気ですね、散歩に行きたいです',
      'supercalifragilisticexpialidocious',
      'あいうえおかきくけこさしすせそたちつてと',
      'お疲れ様でした！また来ますね〜',
    ]
    for (const text of texts) {
      for (const item of splitWords(text, 'ja')) expect(charCount(item), `${text}: ${item}`).toBeLessThanOrEqual(6)
    }
  })

  it('長い単語は均等に割る (端数の 1 文字札を作らない)', () => {
    expect(splitWords('wwwwwwww', 'ja')).toEqual(['wwww', 'wwww'])
    expect(splitWords('88888888', 'ja')).toEqual(['8888', '8888'])
  })

  it('空文字と空白だけのコメントは札なし', () => {
    expect(splitWords('', 'ja')).toEqual([])
    expect(splitWords('   ', 'ja')).toEqual([])
  })
})
