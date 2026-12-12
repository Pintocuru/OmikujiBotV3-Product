// products/src/console/game/OshikuraChain/scripts/oshikuraChainRecord.test.ts
import { describe, expect, it } from 'vitest'
import { createConfigForDifficulty, formatDifficultyLabel, parseConfig } from './oshikuraChainConfig'
import type { GameState } from './oshikuraChainEngine'
import { buildContributionLogs, buildSurvivalLog, buildTimeAttackLog, type RecordTexts } from './oshikuraChainRecord'

/** 終わったゲームの状態 (記録の組み立てが使うのは endedAt / elapsed だけ) */
const finishedState = (seconds: number): GameState =>
  ({ endedAt: seconds, elapsed: seconds }) as unknown as GameState

describe('formatDifficultyLabel', () => {
  it('プリセットの配信スタイルの呼び名を出す', () => {
    expect(formatDifficultyLabel(createConfigForDifficulty(1))).toBe('まったり')
    expect(formatDifficultyLabel(createConfigForDifficulty(2))).toBe('人気')
    expect(formatDifficultyLabel(createConfigForDifficulty(3))).toBe('炎上')
  })

  it('旧 5 段階の保存値 4・5 は 3 に丸めて読む', () => {
    expect(parseConfig({ difficulty: 4 }).config.difficulty).toBe(3)
    expect(parseConfig({ difficulty: 5 }).config.difficulty).toBe(3)
    expect(parseConfig({ difficulty: 5 }).error).toBeNull()
  })

  it('プリセットから導出される値が食い違う設定はカスタムになる', () => {
    const custom = { ...createConfigForDifficulty(3), iconSeconds: 99 }
    expect(formatDifficultyLabel(custom)).toBe('カスタム')
  })

  it('保存済みの旧項目 (初見リセット) は読み捨てる', () => {
    const parsed = parseConfig({ difficulty: 3, resetMultiplierOnFirst: false })
    expect(parsed.error).toBeNull()
    expect(parsed.config.difficulty).toBe(3)
    expect('resetMultiplierOnFirst' in parsed.config).toBe(false)
  })
})

describe('buildSurvivalLog', () => {
  it('item に生存時間と配信スタイルを入れる', () => {
    const log = buildSurvivalLog(finishedState(754), 'run-1', createConfigForDifficulty(3), 1000)
    expect(log.item).toBe('12:34 / 炎上')
    expect(log.score).toBe(754)
    expect(log.id).toBe('run-1:player')
    expect(log.createdAt).toBe(1000)
  })

  it('配信スタイルが違えば item が違う文字列になる', () => {
    const easy = buildSurvivalLog(finishedState(754), 'run-1', createConfigForDifficulty(1), 1000)
    const normal = buildSurvivalLog(finishedState(754), 'run-1', createConfigForDifficulty(3), 1000)
    expect(easy.item).toBe('12:34 / まったり')
    expect(easy.item).not.toBe(normal.item)
    // score は配信スタイルによらず生存秒のまま
    expect(easy.score).toBe(normal.score)
  })

  it('カスタム設定では item がカスタムになる', () => {
    const custom = { ...createConfigForDifficulty(3), initialSeconds: 60 }
    const log = buildSurvivalLog(finishedState(45), 'run-1', custom, 1000)
    expect(log.item).toBe('00:45 / カスタム')
  })
})

describe('buildTimeAttackLog', () => {
  it('item にクリアタイムと配信スタイルを入れる', () => {
    const log = buildTimeAttackLog(finishedState(754), 'run-1', createConfigForDifficulty(3), 1000)
    expect(log.item).toBe('12:34 / 炎上')
    expect(log.score).toBe(754)
  })

  it('カスタム設定では item がカスタムになる', () => {
    const custom = { ...createConfigForDifficulty(3), multiplierRisePerMinute: 0 }
    const log = buildTimeAttackLog(finishedState(45), 'run-1', custom, 1000)
    expect(log.item).toBe('00:45 / カスタム')
  })
})

describe('記録の文言 (RecordTexts)', () => {
  const en: RecordTexts = {
    playerName: 'Streamer',
    difficulty: { names: { 1: 'Chill', 2: 'Popular', 3: 'On Fire' }, custom: 'Custom' },
    contributionItem: (seconds, spawned) => `${seconds}s / ${spawned} icons`,
  }

  it('時間は言語によらず mm:ss で、呼び名と配信者名は渡した文言になる', () => {
    const log = buildSurvivalLog(finishedState(754), 'run-1', createConfigForDifficulty(3), 1000, en)
    expect(log.item).toBe('12:34 / On Fire')
    expect(log.userName).toBe('Streamer')
  })

  it('カスタム設定は、渡したカスタムの呼び名になる', () => {
    const custom = { ...createConfigForDifficulty(3), initialSeconds: 60 }
    expect(buildTimeAttackLog(finishedState(45), 'run-1', custom, 1000, en).item).toBe('00:45 / Custom')
  })

  it('貢献度の item も、渡した文言で組み立てる', () => {
    const state = {
      contributions: { u1: { userId: 'u1', userName: 'A', profileImage: '', seconds: 38.4, spawned: 3 } },
    } as unknown as GameState
    const logs = buildContributionLogs(state, 'run-1', 1000, en)
    expect(logs).toHaveLength(1)
    expect(logs[0].item).toBe('38s / 3 icons')
  })
})
