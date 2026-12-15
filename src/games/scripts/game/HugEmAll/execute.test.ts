// products/src/games/scripts/game/HugEmAll/execute.test.ts
import { describe, it, expect } from 'vitest'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { containsJapanese } from '@/games/shared/containsJapanese'
import { gameLocales } from '@/types/OmikujiData/common/SettingsSchema'
import { hugEmAllMessages } from './messages'
import { GameParamsSchema, gameModes } from './params'
import executeScript from './execute'

describe('HugEmAll', () => {
  it('messages.ts has no missing keys or placeholder mismatches across all gameLocales', () => {
    expect(
      checkGameMessages(
        hugEmAllMessages,
        gameLocales.map((l) => l.value)
      )
    ).toEqual([])
  })

  it('mode は英字の識別子だけを受け付け、それ以外は指定なしになる', () => {
    expect(GameParamsSchema.parse({ mode: 'shield' }).mode).toBe('shield')
    expect(GameParamsSchema.parse({ mode: '盾' }).mode).toBe('')
  })

  it('outputs localized messages in sampleRun', () => {
    expect(executeScript.sampleRun('')).toContain('[ユーザー名]のダンジョン攻略!')
    expect(executeScript.sampleRun('', { locale: 'en' })).toContain("[User name]'s dungeon run!")
    expect(executeScript.sampleRun('', { locale: 'ko' })).toContain('[사용자 이름]님의 던전 공략!')
  })

  it('en / ko の出力に日本語が混ざらない(モードを変えて繰り返す)', () => {
    for (const locale of ['en', 'ko'] as const) {
      for (const mode of gameModes) {
        for (let i = 0; i < 50; i++) {
          const text = executeScript.sampleRun(`mode=${mode}`, { locale })
          expect(containsJapanese(text), `${locale}: ${text}`).toBe(false)
        }
      }
    }
  })

  it('コメントなしの run は、言語ごとの botName を使う', () => {
    const result = executeScript.run('', 'char1', undefined, { locale: 'en' })
    const step = result.steps.find((s) => s.kind === 'message')
    expect(step?.kind === 'message' && step.message).toContain("OmikujiBOT's dungeon run!")
  })

  it('結果を variable ステップ(先頭)で返す', () => {
    const first = executeScript.run('', 'char1', { userId: 'u7', userName: 'テスト' } as never).steps[0]
    expect(first.kind === 'variable' && first.message).toMatch(/^hugemall_payout_u7 = \d+/)
  })
})
