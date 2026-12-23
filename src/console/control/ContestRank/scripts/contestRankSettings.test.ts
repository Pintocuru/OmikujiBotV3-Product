// products/src/console/control/ContestRank/scripts/contestRankSettings.test.ts
import { describe, expect, it } from 'vitest'
import { defaultContestRankSettings } from './contestRank'
import { DEFAULT_PRESET_ID, findPreset } from '../presets/contestRankPresets'
import {
  defaultMigrationOptions,
  initialContestRankSettings,
  parseContestRankSettings,
  parseMigrationOptions,
  serializeContestRankSettings,
  serializeMigrationOptions,
} from './contestRankSettings'

describe('parseMigrationOptions', () => {
  it('保存した選択を読み戻せる。壊れた値は既定値に戻す', () => {
    const options = {
      direction: 'left' as const,
      steps: 2,
      selectedRanks: ['一流', '普通'],
      answerConditions: [1, 'none'] as const,
    }
    expect(
      parseMigrationOptions(serializeMigrationOptions({ ...options, answerConditions: [...options.answerConditions] }))
    ).toEqual(options)
    expect(parseMigrationOptions(null)).toEqual(defaultMigrationOptions())
    expect(parseMigrationOptions('{')).toEqual(defaultMigrationOptions())
    expect(
      parseMigrationOptions(
        JSON.stringify({ direction: 'up', steps: 0, selectedRanks: ['一流', 3, '一流'], answerConditions: ['9', 'x'] })
      )
    ).toEqual({
      direction: 'right',
      steps: 1,
      selectedRanks: ['一流'],
      answerConditions: [],
    })
  })
})

describe('parseContestRankSettings', () => {
  it('保存した設定を、そのまま読み戻せる', () => {
    const settings = {
      rule: 'survival' as const,
      rankKey: 'grade',
      answerKey: 'ans',
      showUnanswerable: true,
      ranks: [
        { name: '参加', answerable: false },
        { name: '一流', answerable: true },
      ],
    }
    expect(parseContestRankSettings(serializeContestRankSettings(settings))).toEqual(settings)
  })

  it('保存がない・壊れているときは既定値', () => {
    expect(parseContestRankSettings(null)).toEqual(defaultContestRankSettings())
    expect(parseContestRankSettings('{')).toEqual(defaultContestRankSettings())
    expect(parseContestRankSettings('[1]')).toEqual(defaultContestRankSettings())
  })

  it('読めない項目だけを既定値に戻す', () => {
    const parsed = parseContestRankSettings(
      JSON.stringify({
        rankKey: '  ',
        answerKey: 5,
        ranks: [
          { name: '参加', answerable: 'yes' },
          { name: '' },
          { name: '参加' },
          'x',
          { name: '普通', answerable: true },
        ],
      })
    )
    expect(parsed.rankKey).toBe('contestRank')
    expect(parsed.answerKey).toBe('answer')
    expect(parsed.showUnanswerable).toBe(false)
    expect(parsed.ranks).toEqual([
      { name: '参加', answerable: false },
      { name: '普通', answerable: true },
    ])
  })

  it('2 つの Key が同じなら、両方を既定値に戻す', () => {
    const parsed = parseContestRankSettings(JSON.stringify({ rankKey: 'answer', answerKey: 'answer', ranks: [] }))
    expect(parsed.rankKey).toBe('contestRank')
    expect(parsed.answerKey).toBe('answer')
  })
})

describe('initialContestRankSettings', () => {
  it('保存がない最初の起動では、既定のプリセットのランクが入っている', () => {
    const settings = initialContestRankSettings(null)
    expect(settings.rankKey).toBe('contestRank')
    expect(settings.ranks.map((rank) => rank.name)).toEqual(
      findPreset(DEFAULT_PRESET_ID)!.ranks.map((rank) => rank.name)
    )
  })

  it('保存があれば、ランクが空でも、プリセットを入れ直さない', () => {
    const saved = serializeContestRankSettings(defaultContestRankSettings())
    expect(initialContestRankSettings(saved).ranks).toEqual([])
  })
})
