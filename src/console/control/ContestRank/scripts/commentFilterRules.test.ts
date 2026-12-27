// products/src/console/control/ContestRank/scripts/commentFilterRules.test.ts
import { describe, expect, it } from 'vitest'
import { buildContestRankCommentFilterRules } from './commentFilterRules'
import type { ContestRankSettings } from './contestRank'

const kakuzukeSettings = (overrides: Partial<ContestRankSettings> = {}): ContestRankSettings => ({
  rule: 'kakuzuke',
  rankKey: 'contestRank',
  answerKey: 'answer',
  ranks: ['参加', '一流', '普通', '二流', '三流', '映す価値なし'].map((name) => ({ name, answerable: true })),
  showUnanswerable: false,
  ...overrides,
})

describe('buildContestRankCommentFilterRules', () => {
  it('格付けでは敬称・映す価値なし→hide、三流→zakoshiName差し替えを作る', () => {
    const rules = buildContestRankCommentFilterRules(kakuzukeSettings())
    expect(rules).toContainEqual({
      when: { tagKey: 'contestRank', equals: '一流' },
      action: { type: 'appendNameSuffix', suffix: '様' },
    })
    expect(rules).toContainEqual({
      when: { tagKey: 'contestRank', equals: '普通' },
      action: { type: 'appendNameSuffix', suffix: 'さん' },
    })
    expect(rules).toContainEqual({
      when: { tagKey: 'contestRank', equals: '二流' },
      action: { type: 'appendNameSuffix', suffix: 'ちゃん' },
    })
    expect(rules).toContainEqual({
      when: { tagKey: 'contestRank', equals: '映す価値なし' },
      action: { type: 'hide' },
    })
    expect(rules).toContainEqual({
      when: { tagKey: 'contestRank', equals: '三流' },
      action: { type: 'renameFromTag', tagKey: 'zakoshiName' },
    })
  })

  it('ランクKeyの設定を条件に使う', () => {
    const rules = buildContestRankCommentFilterRules(kakuzukeSettings({ rankKey: 'myRank' }))
    expect(rules.every((rule) => rule.when.tagKey === 'myRank')).toBe(true)
  })

  it('勝ち残り・ルールなしでは作らない', () => {
    expect(buildContestRankCommentFilterRules(kakuzukeSettings({ rule: 'survival' }))).toEqual([])
    expect(buildContestRankCommentFilterRules(kakuzukeSettings({ rule: null }))).toEqual([])
  })

  it('名前が変わったランクのルールは作らない', () => {
    const settings = kakuzukeSettings({
      ranks: ['参加', '一流', '普通', '二流', '三流改', '映す価値なし'].map((name) => ({ name, answerable: true })),
    })
    const rules = buildContestRankCommentFilterRules(settings)
    expect(rules.some((rule) => rule.action.type === 'renameFromTag')).toBe(false)
    expect(rules.some((rule) => rule.action.type === 'hide')).toBe(true)
  })
})
