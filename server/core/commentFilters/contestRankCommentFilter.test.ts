// products/server/core/commentFilters/contestRankCommentFilter.test.ts
import { describe, expect, it } from 'vitest'
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { CommentFilterContext } from '@server/core/commentFilters'
import { contestRankCommentFilter } from './contestRankCommentFilter'

const makeComment = (): Comment =>
  ({
    id: 'c1',
    data: {
      name: '元の名前',
      displayName: '元の表示名',
      nickname: '元のニックネーム',
      comment: 'こんにちは',
      speechText: 'こんにちは',
    },
  }) as Comment

const contextWithTags = (tags: Record<string, string>): CommentFilterContext => ({
  omiken: { userId: 'u1' } as CommentFilterContext['omiken'],
  getTag: async (key) => tags[key],
})

describe('contestRankCommentFilter', () => {
  it('三流なら表示名を zakoshiName にする', async () => {
    const comment = makeComment()
    const result = await contestRankCommentFilter(
      comment,
      contextWithTags({ contestRank: '三流', zakoshiName: 'トリニク' })
    )
    expect(result).not.toBe(false)
    expect(comment.data.name).toBe('トリニク')
    expect(comment.data.displayName).toBe('トリニク')
    expect(comment.data.nickname).toBe('トリニク')
    expect(comment.data.comment).toBe('こんにちは')
  })

  it('映す価値なしなら false で消す', async () => {
    const result = await contestRankCommentFilter(
      makeComment(),
      contextWithTags({ contestRank: '映す価値なし', zakoshiName: 'トリニク' })
    )
    expect(result).toBe(false)
  })

  it('それ以外のランクはそのまま通す', async () => {
    const comment = makeComment()
    const result = await contestRankCommentFilter(
      comment,
      contextWithTags({ contestRank: '一流', zakoshiName: 'トリニク' })
    )
    expect(result).toBe(comment)
    expect(comment.data.name).toBe('元の名前')
  })

  it('ランクが無いユーザーはそのまま通す', async () => {
    const comment = makeComment()
    const result = await contestRankCommentFilter(comment, contextWithTags({ zakoshiName: 'トリニク' }))
    expect(result).toBe(comment)
    expect(comment.data.name).toBe('元の名前')
  })

  it('zakoshiName が無い三流は元の名前のまま通す', async () => {
    const comment = makeComment()
    const result = await contestRankCommentFilter(comment, contextWithTags({ contestRank: '三流' }))
    expect(result).toBe(comment)
    expect(comment.data.name).toBe('元の名前')
    expect(comment.data.displayName).toBe('元の表示名')
  })
})
