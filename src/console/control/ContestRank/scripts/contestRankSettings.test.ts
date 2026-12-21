// products/src/console/control/ContestRank/scripts/contestRankSettings.test.ts
import { describe, expect, it } from 'vitest'
import { defaultContestRankSettings } from './contestRank'
import { parseContestRankSettings, serializeContestRankSettings } from './contestRankSettings'

describe('parseContestRankSettings', () => {
  it('保存した設定を、そのまま読み戻せる', () => {
    const settings = {
      rankKey: 'grade',
      answerKey: 'ans',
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
