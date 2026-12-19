// products/src/ui/user/CampFesta/scripts/ratingTiers.test.ts
import { describe, expect, it } from 'vitest'
import { getRatingTier } from './ratingTiers'

describe('getRatingTier', () => {
  it('1つ目は豪華、2つ以上なら最後はボロボロ', () => {
    expect(getRatingTier(0, 1)).toBe('luxury')
    expect([0, 1].map((i) => getRatingTier(i, 2))).toEqual(['luxury', 'ruined'])
    expect([0, 1, 2].map((i) => getRatingTier(i, 3))).toEqual(['luxury', 'fine', 'ruined'])
    expect([0, 1, 2, 3].map((i) => getRatingTier(i, 4))).toEqual(['luxury', 'fine', 'shabby', 'ruined'])
  })
})
