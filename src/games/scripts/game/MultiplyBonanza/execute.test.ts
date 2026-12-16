// products/src/games/scripts/game/MultiplyBonanza/execute.test.ts
import { describe, it, expect } from 'vitest'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { gameLocales } from '@/types/OmikujiData/common/SettingsSchema'
import { multiplyBonanzaMessages } from './messages'
import { containsJapanese } from '@/games/shared/containsJapanese'
import { symbolKeys } from './logic/config'
import { GameParamsSchema, bonanzaModes } from './params'
import executeScript from './execute'
import { evaluateGameVariables } from '@/games/shared/testUtils'

describe('MultiplyBonanza', () => {
  it('messages.ts has no missing keys or placeholder mismatches across all gameLocales', () => {
    const issues = checkGameMessages(
      multiplyBonanzaMessages,
      gameLocales.map((l) => l.value)
    )
    expect(issues).toEqual([])
  })

  it('mode は英字の識別子だけを受け付け、それ以外は指定なしになる', () => {
    expect(GameParamsSchema.parse({ mode: 'both' }).mode).toBe('both')
    expect(GameParamsSchema.parse({ mode: '風神' }).mode).toBe('')
  })

  it('en / ko の出力に日本語が混ざらない(モードを変えて繰り返す)', () => {
    for (const locale of ['en', 'ko'] as const) {
      for (const mode of bonanzaModes) {
        for (let i = 0; i < 50; i++) {
          const text = executeScript.sampleRun(`mode=${mode}`, { locale })
          expect(containsJapanese(text), `${locale}: ${text}`).toBe(false)
        }
      }
    }
  })

  it('シンボルのメッセージキーが、シンボルの識別子と1対1で対応する', () => {
    for (const key of symbolKeys) expect(Object.keys(multiplyBonanzaMessages.ja)).toContain(`symbol.${key}`)
  })

  it('outputs localized messages in sampleRun', () => {
    const ja = executeScript.sampleRun('')
    expect(ja).toContain('[ユーザー名]の')

    const en = executeScript.sampleRun('', { locale: 'en' })
    expect(en).toContain("[User name]'s ")

    const ko = executeScript.sampleRun('', { locale: 'ko' })
    expect(ko).toContain('[사용자 이름]님의 ')
  })
})

describe('MultiplyBonanza の出力変数(シナリオの gameRanking へ渡す値)', () => {
  it('score と symbol(絵柄列)が rankingMessages と一致する', () => {
    const omiken = { userId: 'u1', userName: 'テスト' } as never
    for (let i = 0; i < 50; i++) {
      const result = executeScript.run('', 'char1', omiken)
      const vars = evaluateGameVariables(result.steps)
      const slots = result.rankingMessages[0].slots
      expect(vars.multiplybonanza_payout_u1).toBe(slots.score)
      expect(vars.multiplybonanza_symbol_u1).toBe(slots.symbol)
    }
  })
})
