// products/src/games/scripts/game/BomberSpin/execute.test.ts
import { describe, it, expect } from 'vitest'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { gameLocales } from '@/types/OmikujiData/common/SettingsSchema'
import { bomberSpinMessages } from './messages'
import { GameParamsSchema } from './params'
import executeScript from './execute'

describe('BomberSpin', () => {
  it('messages.ts has no missing keys or placeholder mismatches across all gameLocales', () => {
    const issues = checkGameMessages(
      bomberSpinMessages,
      gameLocales.map((l) => l.value)
    )
    expect(issues).toEqual([])
  })

  it('parses legacy Japanese symbol values', () => {
    expect(GameParamsSchema.parse({ symbol: 'チェリー', spin: 3 }).symbol).toBe('cherry')
    expect(GameParamsSchema.parse({ symbol: 'ダイヤモンド', spin: 3 }).symbol).toBe('diamond')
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

  it('uses localized botName when omiken is omitted in run', () => {
    const enResult = executeScript.run('symbol=cherry&spin=3', 'char1', undefined, { locale: 'en' })
    const messageStep = enResult.steps.find((s) => s.kind === 'message')
    expect(messageStep?.kind === 'message' && messageStep.message).toContain("OmikujiBOT's Cherry spin!")
  })
})
