// products/src/games/scripts/game/DwarfBomb/execute.test.ts
import { describe, expect, it } from 'vitest'
import { ExecuteScript } from './execute'
import { PlaceholderVariable } from '@/engine/types/VariablePlaceholder'
import { VariablePlaceholderProcessor } from '@/engine/VariablePlaceholder/VariableProcessor'
import { evaluateGameVariables } from '@/games/shared/testUtils'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { gameLocales } from '@/types/OmikujiData/common/SettingsSchema'
import { dwarfBombMessages } from './messages'
import { containsJapanese } from '@/games/shared/containsJapanese'
import { GameParamsSchema, dwarfModes } from './params'

describe('DwarfBomb execute', () => {
  it('結果を variable ステップ(先頭)で返し、変数名は宣言どおりユーザー別になる', () => {
    const { steps } = new ExecuteScript().run('', 'chara', { userId: 'u7', userName: 'テスト' } as never)
    const first = steps[0]
    expect(first.kind).toBe('variable')
    if (first.kind !== 'variable') return
    expect(first.message).toMatch(
      /^dwarfbomb_payout_u7 = -?\d+(\.\d+)?; dwarfbomb_day_u7 = \d+; dwarfbomb_message_u7 = '.*'$/s
    )
  })

  it('コメントなしのときは userId = test の変数名になる', () => {
    const first = new ExecuteScript().run('', 'chara').steps[0]
    expect(first.kind === 'variable' && first.message).toContain('dwarfbomb_payout_test = ')
  })

  it('返した variable ステップを、実際の評価ブロック処理で評価できる', () => {
    const { steps } = new ExecuteScript().run('', 'chara', { userId: 'u7', userName: 'テスト' } as never)
    const first = steps[0]
    if (first.kind !== 'variable') throw new Error('variable ステップではありません')

    const variable = new PlaceholderVariable()
    new VariablePlaceholderProcessor(variable).run(first.message)

    expect(Object.keys(Object.fromEntries(variable.getEvaluator())).sort()).toEqual([
      'dwarfbomb_day_u7',
      'dwarfbomb_message_u7',
      'dwarfbomb_payout_u7',
    ])
  })

  it('messages.ts has no missing keys or placeholder mismatches across all gameLocales', () => {
    const issues = checkGameMessages(
      dwarfBombMessages,
      gameLocales.map((l) => l.value)
    )
    expect(issues).toEqual([])
  })

  it('mode は英字の識別子だけを受け付け、それ以外は指定なしになる', () => {
    expect(GameParamsSchema.parse({ mode: 'both' }).mode).toBe('both')
    expect(GameParamsSchema.parse({ mode: 'ツルハシ' }).mode).toBe('')
  })

  it('en / ko の出力に日本語が混ざらない(アイテムなしの結果も含め繰り返す)', () => {
    for (const locale of ['en', 'ko'] as const) {
      for (const mode of dwarfModes) {
        for (let i = 0; i < 30; i++) {
          const text = new ExecuteScript().sampleRun(`mode=${mode}`, { locale })
          expect(containsJapanese(text), `${locale}: ${text}`).toBe(false)
        }
      }
    }
  })

  it('outputs localized messages in sampleRun', () => {
    const ja = new ExecuteScript().sampleRun('')
    expect(ja).toContain('[ユーザー名]は🐰')
    expect(ja).toContain('枚獲得!')

    const en = new ExecuteScript().sampleRun('', { locale: 'en' })
    expect(en).toContain('[User name] went to the mine with 🐰')
    expect(en).toContain('coins won!')

    const ko = new ExecuteScript().sampleRun('', { locale: 'ko' })
    expect(ko).toContain('[사용자 이름]님은 🐰')
    expect(ko).toContain('코인 획득!')
  })
})

describe('dwarfbomb の本文(message step は返さず、出力変数で渡す)', () => {
  it('message step を返さない', () => {
    const steps = new ExecuteScript().run('', 'char1', { userId: 'u7', userName: 'テスト' } as never).steps
    expect(steps.some((s) => s.kind === 'message')).toBe(false)
  })

  it('本文が dwarfbomb_message_<userId> に出る(特殊文字の名前も、そのまま値になる)', () => {
    const name = `a'b\\c;d\ne😀<<user>>[[x]]`
    const vars = evaluateGameVariables(
      new ExecuteScript().run('', 'char1', { userId: 'u7', userName: name } as never).steps
    )
    expect(vars.dwarfbomb_message_u7).toContain(name)
  })

  it('コメントなしは userId = test の変数名で、ボット名の本文になる', () => {
    const vars = evaluateGameVariables(new ExecuteScript().run('', 'char1', undefined, { locale: 'en' }).steps)
    expect(String(vars.dwarfbomb_message_test)).toContain('OmikujiBOT')
  })
})
