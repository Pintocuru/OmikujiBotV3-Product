// products/src/games/scripts/game/MultiplyBonanza/execute.test.ts
import { describe, it, expect } from 'vitest'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { gameLocales } from '@/types/OmikujiData/common/SettingsSchema'
import { multiplyBonanzaMessages } from './messages'
import { GameParamsSchema } from './params'
import executeScript from './execute'

describe('MultiplyBonanza', () => {
  it('messages.ts has no missing keys or placeholder mismatches across all gameLocales', () => {
    const issues = checkGameMessages(
      multiplyBonanzaMessages,
      gameLocales.map((l) => l.value)
    )
    expect(issues).toEqual([])
  })

  it('parses legacy Japanese mode values', () => {
    expect(GameParamsSchema.parse({ mode: '風神' }).mode).toBe('wind')
    expect(GameParamsSchema.parse({ mode: '雷神' }).mode).toBe('thunder')
    expect(GameParamsSchema.parse({ mode: '風雷神' }).mode).toBe('windThunder')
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
