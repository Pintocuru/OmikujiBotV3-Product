// products/src/console/control/ContestRank/scripts/answerCounts.test.ts
import { describe, expect, it } from 'vitest'
import { countAnswers } from './answerCounts'
import type { ContestRankSettings } from './contestRankDefinitions'

const settings: ContestRankSettings = {
  rule: null,
  rankKey: 'rank',
  answerKey: 'ans',
  showUnanswerable: true,
  ranks: [
    { name: '回答可', answerable: true },
    { name: '脱落', answerable: false },
  ],
}
const user = (ans?: string, rank = '回答可'): { tags: Record<string, string> } => ({
  tags: ans === undefined ? { rank } : { rank, ans },
})

describe('countAnswers', () => {
  it('回答番号ごとに数え、無回答・不正な値は数えない', () => {
    const users = [user('1'), user('1'), user('4'), user(''), user('5'), user()]
    expect(countAnswers(users, settings)).toEqual([2, 0, 0, 1])
  })

  it('回答できないランクと未登録の人は数えない', () => {
    const users = [user('2', '脱落'), { tags: { ans: '2' } }, user('2')]
    expect(countAnswers(users, settings)).toEqual([0, 1, 0, 0])
  })
})
