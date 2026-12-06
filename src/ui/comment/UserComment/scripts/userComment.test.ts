// products/src/ui/comment/UserComment/scripts/userComment.test.ts
import { describe, expect, it } from 'vitest'
import type { BotMessageBubbleType } from '@product/types/generator'
import { ANONYMOUS_NAME, anonymousId, resolveCommentName, resolveCommentTitle } from './userCommentName'
import { buildEntries, type UserCommentSettings, type UserCommentUser } from './userCommentEntries'
import { createSideLocker, isSplitEnabled, parseTagValues, resolveCommentSide } from './userCommentSide'

const defaults: UserCommentSettings = {
  maxItems: 8,
  nameMode: 'userName',
  showTitle: true,
  sideTagKey: '',
  leftTagValues: '',
}

const make = (id: string, origin?: { userName: string; userId: string; comment: string }) =>
  ({ id, origin, bubble: { message: `結果${id}` } }) as unknown as BotMessageBubbleType

describe('anonymousId', () => {
  it('同じ userId なら同じ ID、違えば別の ID', () => {
    expect(anonymousId('user-a')).toBe(anonymousId('user-a'))
    expect(anonymousId('user-a')).not.toBe(anonymousId('user-b'))
  })
  it('7 文字の英数字になる(空の userId でも)', () => {
    expect(anonymousId('user-a')).toMatch(/^[0-9a-z]{7}$/)
    expect(anonymousId('')).toMatch(/^[0-9a-z]{7}$/)
  })
})

describe('resolveCommentName', () => {
  const user = { userName: 'たろう', userId: 'u1' }
  it('userName: ユーザー名。空なら名無しさん', () => {
    expect(resolveCommentName(user, 'userName')).toBe('たろう')
    expect(resolveCommentName({ ...user, userName: '' }, 'userName')).toBe(ANONYMOUS_NAME)
  })
  it('anonymous: 名無しさん + ID(ユーザー名は出さない)', () => {
    const name = resolveCommentName(user, 'anonymous')
    expect(name).toBe(`${ANONYMOUS_NAME} ID:${anonymousId('u1')}`)
    expect(name).not.toContain('たろう')
  })
})

describe('buildEntries', () => {
  const origin = (n: number) => ({ userName: `u${n}`, userId: `id${n}`, comment: `コメント${n}` })

  it('origin のないメッセージは除く', () => {
    const entries = buildEntries([make('1', origin(1)), make('2'), make('3', origin(3))], defaults)
    expect(entries.map((e) => e.id)).toEqual(['1', '3'])
  })
  it('新しいものから maxItems 件を、古い順で返す', () => {
    const messages = [1, 2, 3, 4].map((n) => make(String(n), origin(n)))
    const entries = buildEntries(messages, { ...defaults, maxItems: 2 })
    expect(entries.map((e) => e.id)).toEqual(['3', '4'])
  })
  it('コメントと結果を取り出す', () => {
    const [entry] = buildEntries([make('1', origin(1))], defaults)
    expect(entry).toMatchObject({ name: 'u1', comment: 'コメント1', reply: '結果1' })
  })
})

describe('resolveCommentTitle', () => {
  it('二つ名を返す。表示しない設定・未設定は空', () => {
    expect(resolveCommentTitle(' 隊長 ', true)).toBe('隊長')
    expect(resolveCommentTitle('隊長', false)).toBe('')
    expect(resolveCommentTitle(undefined, true)).toBe('')
  })
})

describe('parseTagValues / isSplitEnabled', () => {
  it('「,」「、」改行で区切り、空白と空要素を除く', () => {
    expect(parseTagValues(' A, B、O\nAB ,, ')).toEqual(['A', 'B', 'O', 'AB'])
    expect(parseTagValues('')).toEqual([])
  })
  it('key が空(空白のみ)なら振り分けなし', () => {
    expect(isSplitEnabled('')).toBe(false)
    expect(isSplitEnabled('  ')).toBe(false)
    expect(isSplitEnabled('血液型')).toBe(true)
  })
})

describe('resolveCommentSide', () => {
  it('key が空: すべて left', () => {
    expect(resolveCommentSide({ 血液型: 'A' }, '', 'A')).toBe('left')
    expect(resolveCommentSide(undefined, '', '')).toBe('left')
  })
  it('その key の tag がない・空: right', () => {
    expect(resolveCommentSide(undefined, '血液型', 'A')).toBe('right')
    expect(resolveCommentSide({ 都道府県: '埼玉' }, '血液型', '')).toBe('right')
    expect(resolveCommentSide({ 血液型: '' }, '血液型', '')).toBe('right')
  })
  it('左の値が空: tag がある人は left', () => {
    expect(resolveCommentSide({ 血液型: 'B' }, '血液型', '')).toBe('left')
  })
  it('左の値がある: 一覧にあれば left、なければ right', () => {
    expect(resolveCommentSide({ 血液型: 'A' }, '血液型', 'A, O')).toBe('left')
    expect(resolveCommentSide({ 血液型: 'B' }, '血液型', 'A, O')).toBe('right')
  })
})

describe('buildEntries: 二つ名と左右', () => {
  const origin = (n: number) => ({ userName: `u${n}`, userId: `id${n}`, comment: `コメント${n}` })
  const users: Record<string, UserCommentUser> = {
    id1: { title: '隊長', tags: { 血液型: 'A' } },
    id2: { title: '', tags: { 血液型: 'B' } },
  }
  const split = { ...defaults, sideTagKey: '血液型', leftTagValues: 'A' }

  it('二つ名を取り出す(設定でオフにすると空)', () => {
    const messages = [make('1', origin(1)), make('2', origin(2))]
    const on = buildEntries(messages, defaults, (id) => users[id] ?? null)
    expect(on.map((e) => e.title)).toEqual(['隊長', ''])
    const off = buildEntries(messages, { ...defaults, showTitle: false }, (id) => users[id] ?? null)
    expect(off.map((e) => e.title)).toEqual(['', ''])
  })

  it('tag の値で左右が決まる。未登録のユーザー・名簿にいないユーザーは right', () => {
    const messages = [make('1', origin(1)), make('2', origin(2)), make('3', origin(3))]
    const entries = buildEntries(messages, split, (id) => users[id] ?? null)
    expect(entries.map((e) => e.side)).toEqual(['left', 'right', 'right'])
  })

  it('振り分けなしなら、すべて left', () => {
    const entries = buildEntries([make('2', origin(2))], defaults, (id) => users[id] ?? null)
    expect(entries[0].side).toBe('left')
  })

  it('表示済みのコメントは、あとから tag が変わっても動かない。新しいコメントは新しい tag で決まる', () => {
    const locker = createSideLocker()
    let current: Record<string, UserCommentUser> = { id2: { title: '', tags: {} } }
    const lookup = (id: string) => current[id] ?? null

    const first = buildEntries([make('1', origin(2))], split, lookup, locker)
    expect(first[0].side).toBe('right') // tag が届く前

    current = { id2: { title: '', tags: { 血液型: 'A' } } } // ポーリングで tag が届いた
    const second = buildEntries([make('1', origin(2)), make('2', origin(2))], split, lookup, locker)
    expect(second.map((e) => e.side)).toEqual(['right', 'left']) // 1 は動かず、2 は新しい tag
  })

  it('表示から外れたコメントの記録は捨てる', () => {
    const locker = createSideLocker()
    const lookup = (id: string) => users[id] ?? null
    buildEntries([make('1', origin(1)), make('2', origin(2))], { ...split, maxItems: 1 }, lookup, locker)
    // 1 は外れているので、同じ id が戻ってきたら改めて判定される(記録が残っていない)
    let calls = 0
    expect(locker.get('1', () => (calls++, 'right'))).toBe('right')
    expect(calls).toBe(1)
  })
})
