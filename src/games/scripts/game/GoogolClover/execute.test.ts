// products/src/games/scripts/game/GoogolClover/execute.test.ts
import { describe, it, expect } from 'vitest'
import { evaluateGameVariables } from '@/games/shared/testUtils'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { containsJapanese } from '@/games/shared/containsJapanese'
import { gameLocales } from '@/types/OmikujiData/common/SettingsSchema'
import { ExecuteScript } from './execute'
import { googolCloverMessages } from './messages'
import { splitFunds } from './logic/format'
import { playTurn } from './logic/game'
import { INITIAL_STATE } from './logic/types'

describe('GoogolClover', () => {
  it('messages.ts has no missing keys or placeholder mismatches across all gameLocales', () => {
    expect(
      checkGameMessages(
        googolCloverMessages,
        gameLocales.map((l) => l.value)
      )
    ).toEqual([])
  })

  it('outputs localized messages in sampleRun', () => {
    const script = new ExecuteScript()
    expect(script.sampleRun('')).toContain('[ユーザー名]は')
    expect(script.sampleRun('', { locale: 'en' })).toContain('[User name] rolls the dice!')
    expect(script.sampleRun('', { locale: 'ko' })).toContain('[사용자 이름]님이 주사위를 굴립니다!')
  })

  it('en / ko の出力に日本語が混ざらない(成功も失敗も含め繰り返す)', () => {
    const script = new ExecuteScript()
    for (const locale of ['en', 'ko'] as const) {
      for (let i = 0; i < 100; i++) {
        const text = script.sampleRun('', { locale })
        expect(containsJapanese(text), `${locale}: ${text}`).toBe(false)
      }
    }
  })

  it('sampleRun は状態を残さない', () => {
    const script = new ExecuteScript()
    for (let i = 0; i < 20; i++) script.sampleRun('')
    expect((script as unknown as { userStates: Map<string, unknown> }).userStates.size).toBe(0)
  })

  it('成功が続く間は状態を引き継ぎ、失敗したら消える。symbol は言語によらない', () => {
    const script = new ExecuteScript()
    const omiken = { userId: 'u1', userName: 'テスト' } as never
    let sawFailure = false
    for (let i = 0; i < 300 && !sawFailure; i++) {
      const vars = evaluateGameVariables(script.run('', 'char1', omiken, { locale: 'en' }).steps)
      expect(vars.googolclover_symbol_u1).toMatch(/^#\d+$/)
      if (vars.googolclover_score_u1 === 0) sawFailure = true
    }
    expect(sawFailure).toBe(true)
  })

  it('結果を variable ステップ(先頭)で返す', () => {
    const first = new ExecuteScript().run('', 'char1', { userId: 'u7', userName: 'テスト' } as never).steps[0]
    expect(first.kind === 'variable' && first.message).toMatch(/^googolclover_score_u7 = /)
  })
})

describe('GoogolClover logic', () => {
  it('playTurn は成功か失敗のどちらかを返し、倍率は SPINS 以内', () => {
    for (let i = 0; i < 200; i++) {
      const turn = playTurn(INITIAL_STATE)
      expect(turn.multipliers.length).toBeLessThanOrEqual(5)
      if (turn.kind === 'success') expect(turn.state.successCount).toBe(1)
    }
  })

  it('splitFunds は桁が小さいうちは仮数部だけを返す', () => {
    expect(splitFunds(3.7, 4)).toEqual({ base: '4', exp: null })
    expect(splitFunds(1.234, 56)).toEqual({ base: '1.23', exp: 56 })
  })
})

describe('GoogolClover の出力変数(シナリオの gameRanking へ渡す値)', () => {
  it('symbol・scoreText・rankingScore が出る(成功も失敗も)', () => {
    const script = new ExecuteScript()
    const omiken = { userId: 'u1', userName: 'テスト' } as never
    let sawFailure = false
    for (let i = 0; i < 300; i++) {
      const result = script.run('', 'char1', omiken)
      const vars = evaluateGameVariables(result.steps)
      expect(vars.googolclover_symbol_u1).toMatch(/^#\d+$/)
      expect(typeof vars.googolclover_scoreText_u1).toBe('string')
      // 文字列で届いても、toRankingEntry は数値として読める
      const score = Number(vars.googolclover_rankingScore_u1)
      expect(Number.isNaN(score)).toBe(false)
      if (score === 0) {
        expect(vars.googolclover_scoreText_u1).toBe('0')
        sawFailure = true
      }
    }
    expect(sawFailure).toBe(true)
  })

  it('指数表記の scoreText(e+)も文字列のまま届く', () => {
    const steps = [
      { kind: 'variable', message: "googolclover_scoreText_u1 = '1.234567890e+11'" },
    ]
    expect(evaluateGameVariables(steps).googolclover_scoreText_u1).toBe('1.234567890e+11')
  })
})

describe('googolclover の本文(message step は返さず、出力変数で渡す)', () => {
  it('message step を返さない', () => {
    const steps = new ExecuteScript().run('', 'char1', { userId: 'u7', userName: 'テスト' } as never).steps
    expect(steps.some((s) => s.kind === 'message')).toBe(false)
  })

  it('本文が googolclover_message_<userId> に出る(特殊文字の名前も、そのまま値になる)', () => {
    const name = `a'b\\c;d\ne😀<<user>>[[x]]`
    const vars = evaluateGameVariables(new ExecuteScript().run('', 'char1', { userId: 'u7', userName: name } as never).steps)
    expect(vars.googolclover_message_u7).toContain(name)
  })

  it('コメントなしは userId = test の変数名で、ボット名の本文になる', () => {
    const vars = evaluateGameVariables(new ExecuteScript().run('', 'char1', undefined, { locale: 'en' }).steps)
    expect(String(vars.googolclover_message_test)).toContain('OmikujiBOT')
  })
})
