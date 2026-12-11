// products/src/console/game/OshikuraChain/scripts/oshikuraChainRecord.test.ts
import { describe, expect, it } from 'vitest'
import { createConfigForDifficulty, formatDifficultyLabel } from './oshikuraChainConfig'
import type { GameState } from './oshikuraChainEngine'
import { buildSurvivalLog, buildTimeAttackLog } from './oshikuraChainRecord'

/** 終わったゲームの状態 (記録の組み立てが使うのは endedAt / elapsed だけ) */
const finishedState = (seconds: number): GameState =>
  ({ endedAt: seconds, elapsed: seconds }) as unknown as GameState

describe('formatDifficultyLabel', () => {
  it('プリセットの難易度をそのまま出す', () => {
    expect(formatDifficultyLabel(createConfigForDifficulty(1))).toBe('難易度1')
    expect(formatDifficultyLabel(createConfigForDifficulty(3))).toBe('難易度3')
    expect(formatDifficultyLabel(createConfigForDifficulty(5))).toBe('難易度5')
  })

  it('プリセットから導出される値が食い違う設定はカスタムになる', () => {
    const custom = { ...createConfigForDifficulty(3), iconSeconds: 99 }
    expect(formatDifficultyLabel(custom)).toBe('カスタム')
  })

  it('初見コメントの倍率リセットの有無は難易度の判定に含めない', () => {
    expect(formatDifficultyLabel(createConfigForDifficulty(3, false))).toBe('難易度3')
  })
})

describe('buildSurvivalLog', () => {
  it('item に生存時間と難易度を入れる', () => {
    const log = buildSurvivalLog(finishedState(754), 'run-1', createConfigForDifficulty(3), 1000)
    expect(log.item).toBe('12分34秒 / 難易度3')
    expect(log.score).toBe(754)
    expect(log.id).toBe('run-1:player')
    expect(log.createdAt).toBe(1000)
  })

  it('難易度が違えば item が違う文字列になる', () => {
    const easy = buildSurvivalLog(finishedState(754), 'run-1', createConfigForDifficulty(1), 1000)
    const normal = buildSurvivalLog(finishedState(754), 'run-1', createConfigForDifficulty(3), 1000)
    expect(easy.item).toBe('12分34秒 / 難易度1')
    expect(easy.item).not.toBe(normal.item)
    // score は難易度によらず生存秒のまま
    expect(easy.score).toBe(normal.score)
  })

  it('カスタム設定では item がカスタムになる', () => {
    const custom = { ...createConfigForDifficulty(3), initialSeconds: 60 }
    const log = buildSurvivalLog(finishedState(45), 'run-1', custom, 1000)
    expect(log.item).toBe('45秒 / カスタム')
  })
})

describe('buildTimeAttackLog', () => {
  it('item にクリアタイムと難易度を入れる', () => {
    const log = buildTimeAttackLog(finishedState(754), 'run-1', createConfigForDifficulty(3), 1000)
    expect(log.item).toBe('12分34秒 / 難易度3')
    expect(log.score).toBe(754)
  })

  it('カスタム設定では item がカスタムになる', () => {
    const custom = { ...createConfigForDifficulty(5), multiplierRisePerMinute: 0 }
    const log = buildTimeAttackLog(finishedState(45), 'run-1', custom, 1000)
    expect(log.item).toBe('45秒 / カスタム')
  })
})
