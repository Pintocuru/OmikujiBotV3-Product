// products/src/games/scripts/game/BomberSpin/execute.test.ts
import { describe, it, expect } from 'vitest'
import { evaluateGameVariables } from '@/games/shared/testUtils'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { containsJapanese } from '@/games/shared/containsJapanese'
import { gameLocales } from '@/types/OmikujiData/common/SettingsSchema'
import { bomberSpinMessages } from './messages'
import { symbol as symbolOptions } from './params'
import executeScript from './execute'

describe('BomberSpin', () => {
  it('messages.ts has no missing keys or placeholder mismatches across all gameLocales', () => {
    const issues = checkGameMessages(
      bomberSpinMessages,
      gameLocales.map((l) => l.value)
    )
    expect(issues).toEqual([])
  })

  it('outputs localized messages in sampleRun', () => {
    const ja = executeScript.sampleRun('symbol=cherry&spin=3')
    expect(ja).toContain('[ユーザー名]のチェリースピン!')
    expect(ja).toContain('枚獲得!')

    const en = executeScript.sampleRun('symbol=cherry&spin=3', { locale: 'en' })
    expect(en).toContain("[User name]'s Cherry spin!")
    expect(en).toContain('coins won!')

    const ko = executeScript.sampleRun('symbol=cherry&spin=3', { locale: 'ko' })
    expect(ko).toContain('[사용자 이름]님의 체리 스핀!')
    expect(ko).toContain('코인 획득!')
  })

  it('en / ko の出力に日本語が混ざらない(絵柄・回数を変えて繰り返す)', () => {
    for (const locale of ['en', 'ko'] as const) {
      for (const symbol of symbolOptions) {
        for (let spin = 3; spin <= 8; spin++) {
          const text = executeScript.sampleRun(`symbol=${symbol}&spin=${spin}`, { locale })
          expect(containsJapanese(text), `${locale}: ${text}`).toBe(false)
        }
      }
    }
  })

  it('uses localized botName when omiken is omitted in run', () => {
    const enResult = executeScript.run('symbol=cherry&spin=3', 'char1', undefined, { locale: 'en' })
    const messageStep = enResult.steps.find((s) => s.kind === 'message')
    expect(messageStep?.kind === 'message' && messageStep.message).toContain("OmikujiBOT's Cherry spin!")
  })

  it('ランキングの絵柄は言語によらない(絵文字)', () => {
    const omiken = { userId: 'u1', userName: 'テスト' } as never
    for (const locale of ['ja', 'en', 'ko'] as const) {
      const ranking = executeScript.run('symbol=cherry&spin=3', 'char1', omiken, { locale }).rankingMessages[0]
      expect(ranking.slots.symbol).toBe('🍒')
    }
  })
})

describe('BomberSpin の出力変数(シナリオの gameRanking へ渡す値)', () => {
  it('score と symbol が rankingMessages と一致する。symbol は言語によらない', () => {
    const omiken = { userId: 'u1', userName: 'テスト' } as never
    for (const locale of ['ja', 'en', 'ko'] as const) {
      const result = executeScript.run('symbol=cherry&spin=3', 'char1', omiken, { locale })
      const vars = evaluateGameVariables(result.steps)
      const slots = result.rankingMessages[0].slots
      expect(vars.bomberspin_payout_u1).toBe(slots.score)
      expect(vars.bomberspin_symbol_u1).toBe(slots.symbol)
      expect(vars.bomberspin_symbol_u1).toBe('🍒')
    }
  })
})
