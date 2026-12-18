// products/src/ui/user/CampFesta/scripts/campLists.test.ts
import { describe, expect, it } from 'vitest'
import { buildCampCommentLists, buildCampUserLists, CAMP_COMMENT_LIMIT } from './campLists'
import { CampFestaSchema } from '@product/types/ui'
import type { UserStatsRecord } from '@/types/api'
import type { OmikenCommentType } from '@/types/OmikenComment'

const settings = CampFestaSchema.parse({})
const user = (userId: string, santa: string | undefined, lastVisit: number) =>
  ({ userId, userName: userId, profileImage: '', lastVisit, tags: santa ? { santa } : {} }) as UserStatsRecord

describe('buildCampUserLists', () => {
  it('タグ値で振り分け、新しい順・一致しない人は出ない', () => {
    const lists = buildCampUserLists(
      [user('a', 'good', 1), user('b', 'bad', 3), user('c', 'good', 2), user('d', undefined, 4), user('e', 'other', 5)],
      settings
    )
    expect(lists[0].map((e) => e.key)).toEqual(['c', 'a'])
    expect(lists[1].map((e) => e.key)).toEqual(['b'])
  })
})

describe('buildCampCommentLists', () => {
  it('コメントした人のタグで振り分け、50件上限', () => {
    const users = [user('a', 'good', 1), user('b', 'bad', 1)]
    const comments = Array.from({ length: 60 }, (_, i) => ({
      id: `c${i}`,
      userId: 'a',
      userName: 'a',
      profileImage: '',
      timestamp: i,
      comment: `m${i}`,
    })) as OmikenCommentType[]
    comments.push({
      id: 'x',
      userId: 'b',
      userName: 'b',
      profileImage: '',
      timestamp: 100,
      comment: 'bad!',
    } as OmikenCommentType)
    const lists = buildCampCommentLists(comments, users, settings)
    expect(lists[0]).toHaveLength(CAMP_COMMENT_LIMIT)
    expect(lists[0][0].comment).toBe('m59')
    expect(lists[1].map((e) => e.comment)).toEqual(['bad!'])
  })
})

describe('CampFestaSchema', () => {
  it('初期値は santa / good・bad / ユーザーリスト', () => {
    expect(settings).toMatchObject({ tagKey: 'santa', values: ['good', 'bad'], isCommentList: false })
  })

  it('valuesは1〜4個(グループ数)', () => {
    expect(CampFestaSchema.parse({ values: ['a', 'b', 'c'] }).values).toEqual(['a', 'b', 'c'])
    expect(CampFestaSchema.parse({ values: ['a', 'b', 'c', 'd'] }).values).toHaveLength(4)
    expect(CampFestaSchema.parse({ values: ['a'] }).values).toEqual(['a'])
    expect(CampFestaSchema.parse({ values: [] }).values).toEqual(['good', 'bad'])
    expect(CampFestaSchema.parse({ values: ['a', 'b', 'c', 'd', 'e'] }).values).toEqual(['good', 'bad'])
  })

  it('3グループでも振り分けられる', () => {
    const fes = CampFestaSchema.parse({ component: 'fesComments', values: ['good', 'bad', 'other'] })
    const lists = buildCampUserLists([user('a', 'good', 1), user('b', 'other', 2)], fes)
    expect(lists.map((list) => list.map((e) => e.key))).toEqual([['a'], [], ['b']])
  })
})
