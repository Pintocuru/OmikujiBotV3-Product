// products/src/ui/user/QuizChoice/liveCounts.test.ts
import { describe, expect, it } from 'vitest'
import { COUNTS_TTL_MS, liveCounts } from './liveCounts'

const data = { question: 'Q', choices: ['A', 'B'], highlight: null }
const state = { v: 1 as const, data, counts: [3, 0, 0, 0], sentAt: 1000 }

describe('liveCounts', () => {
  it('期限内の Console の人数を返す', () => {
    expect(liveCounts(state, data, 1000 + COUNTS_TTL_MS)).toEqual([3, 0, 0, 0])
  })

  it('期限切れ・別の表示データ・人数なしは返さない', () => {
    expect(liveCounts(state, data, 1001 + COUNTS_TTL_MS)).toBeUndefined()
    expect(liveCounts(state, { ...data }, 1000)).toBeUndefined()
    expect(liveCounts({ v: 1, data }, data, 1000)).toBeUndefined()
    expect(liveCounts(null, data, 1000)).toBeUndefined()
  })
})
