// products/src/console/control/ContestRank/scripts/contestRank.test.ts
import { describe, expect, it } from 'vitest'
import {
  addRank,
  buildUndo,
  chunkUpdates,
  countAnswered,
  countByRank,
  defaultContestRankSettings,
  migrationUpdates,
  groupByAnswer,
  groupByRank,
  parseAnswer,
  planMigration,
  removeRank,
  renameRank,
  renameUpdates,
  resetAnswerUpdates,
  setRankAnswerable,
  undoUpdates,
  undoableEntries,
  isUndoValid,
  judgeAnswerResetUpdates,
  planSignature,
  validateRankName,
  validateTagKey,
  type AnswerCondition,
  type ContestRankSettings,
  type MigrationOptions,
  planMemberRank,
} from './contestRank'

const settings = (): ContestRankSettings => ({
  rule: null,
  rankKey: 'contestRank',
  answerKey: 'answer',
  showUnanswerable: false,
  ranks: [
    { name: '参加', answerable: false },
    { name: '普通', answerable: true },
    { name: '一流', answerable: true },
  ],
})

const user = (userId: string, tags: Record<string, string> = {}) => ({ userId, userName: `name-${userId}`, tags })

const options = (patch: Partial<MigrationOptions> = {}): MigrationOptions => ({
  direction: 'right',
  steps: 1,
  sourceRanks: new Set(['参加', '普通', '一流']),
  answerConditions: new Set<AnswerCondition>(),
  ...patch,
})

describe('validateTagKey / validateRankName', () => {
  it('Key は、空・長すぎ・予約語・もう一方と同じを弾く', () => {
    expect(validateTagKey('contestRank', 'answer')).toBeNull()
    expect(validateTagKey('  ', 'answer')).toBe('empty')
    expect(validateTagKey('a'.repeat(51), 'answer')).toBe('tooLong')
    expect(validateTagKey('__proto__', 'answer')).toBe('reserved')
    expect(validateTagKey('answer', 'answer')).toBe('same')
  })

  it('ランク名は、空・長すぎ・重複を弾く(名称変更では自分自身との重複は許す)', () => {
    const { ranks } = settings()
    expect(validateRankName('特別', ranks)).toBeNull()
    expect(validateRankName(' ', ranks)).toBe('empty')
    expect(validateRankName('a'.repeat(201), ranks)).toBe('tooLong')
    expect(validateRankName('普通', ranks)).toBe('duplicate')
    expect(validateRankName('普通', ranks, '普通')).toBeNull()
    expect(validateRankName('一流', ranks, '普通')).toBe('duplicate')
  })
})

describe('ランク定義の編集', () => {
  it('追加したランクは回答不可で、末尾に入る。重複する名前は追加されない', () => {
    const added = addRank(settings(), '特別')
    expect(added.ranks.at(-1)).toEqual({ name: '特別', answerable: false })
    expect(addRank(added, '特別')).toBe(added)
  })
})

describe('parseAnswer', () => {
  it('未設定・空は無回答、1〜4 はその数、それ以外は不正', () => {
    expect(parseAnswer(undefined)).toBe('none')
    expect(parseAnswer('')).toBe('none')
    expect(parseAnswer('3')).toBe(3)
    for (const invalid of ['0', '5', '1.0', ' 1', 'a', '１']) expect(parseAnswer(invalid), invalid).toBeNull()
  })
})

describe('countByRank / countAnswered', () => {
  it('登録済みランクだけ数える', () => {
    const users = [
      user('a', { contestRank: '参加' }),
      user('b', { contestRank: '参加' }),
      user('c', { contestRank: '消えたランク' }),
      user('d'),
    ]
    expect([...countByRank(users, settings())]).toEqual([
      ['参加', 2],
      ['普通', 0],
      ['一流', 0],
    ])
  })

  it('回答 Key に空以外の値があるユーザーだけ数える', () => {
    expect(countAnswered([user('a', { answer: '1' }), user('b', { answer: '' }), user('c')], 'answer')).toBe(1)
  })
})

describe('planMigration', () => {
  it('ランク Key 未設定・未登録ランクのユーザーは対象外(観戦者は参加者にならない)', () => {
    const users = [user('a', { contestRank: '参加' }), user('b'), user('c', { contestRank: '消えたランク' })]
    const plan = planMigration(users, settings(), options())
    expect(plan.matched).toBe(1)
    expect(plan.moves).toEqual([{ userId: 'a', userName: 'name-a', from: '参加', to: '普通' }])
  })

  it('選んだランクのユーザーだけを動かす', () => {
    const users = [user('a', { contestRank: '参加' }), user('b', { contestRank: '普通' })]
    const plan = planMigration(users, settings(), options({ sourceRanks: new Set(['普通']) }))
    expect(plan.moves.map((move) => move.userId)).toEqual(['b'])
  })

  it('N 段階動かす。範囲外は端に留まり、動かない人は moves に入らない', () => {
    const users = [user('a', { contestRank: '参加' }), user('b', { contestRank: '一流' })]
    const right = planMigration(users, settings(), options({ steps: 5 }))
    expect(right.matched).toBe(2)
    expect(right.moves).toEqual([{ userId: 'a', userName: 'name-a', from: '参加', to: '一流' }])

    const left = planMigration(users, settings(), options({ direction: 'left', steps: 5 }))
    expect(left.moves).toEqual([{ userId: 'b', userName: 'name-b', from: '一流', to: '参加' }])
  })

  it('段数は 1 以上の整数にそろえる', () => {
    const users = [user('a', { contestRank: '参加' })]
    expect(planMigration(users, settings(), options({ steps: 0 })).moves[0].to).toBe('普通')
    expect(planMigration(users, settings(), options({ steps: 1.9 })).moves[0].to).toBe('普通')
    expect(planMigration(users, settings(), options({ steps: Number.NaN })).moves[0].to).toBe('普通')
  })

  it('回答条件があれば、ランク条件と両方に当てはまる人だけを動かす', () => {
    const users = [
      user('a', { contestRank: '普通', answer: '1' }),
      user('b', { contestRank: '普通', answer: '2' }),
      user('c', { contestRank: '普通' }),
    ]
    const only1 = planMigration(users, settings(), options({ answerConditions: new Set<AnswerCondition>([1]) }))
    expect(only1.moves.map((move) => move.userId)).toEqual(['a'])

    const noAnswer = planMigration(users, settings(), options({ answerConditions: new Set<AnswerCondition>(['none']) }))
    expect(noAnswer.moves.map((move) => move.userId)).toEqual(['c'])

    const either = planMigration(users, settings(), options({ answerConditions: new Set<AnswerCondition>([1, 2]) }))
    expect(either.moves.map((move) => move.userId)).toEqual(['a', 'b'])
  })

  it('回答条件を使うとき、回答不可ランク・不正な回答 Value は対象外。使わなければ対象になる', () => {
    const users = [
      user('a', { contestRank: '参加', answer: '1' }), // 回答不可ランク
      user('b', { contestRank: '普通', answer: '9' }), // 不正な Value
    ]
    const withCondition = planMigration(
      users,
      settings(),
      options({ answerConditions: new Set<AnswerCondition>([1, 'none']) })
    )
    expect(withCondition.matched).toBe(0)
    expect(planMigration(users, settings(), options()).matched).toBe(2)
  })
})

describe('送る更新の組み立て', () => {
  const moves = [
    { userId: 'a', userName: 'name-a', from: '参加', to: '普通' },
    { userId: 'b', userName: 'name-b', from: '普通', to: '一流' },
  ]

  it('移行は、ランク Key の Value だけを置き換える(setTag)', () => {
    expect(migrationUpdates('contestRank', moves)).toEqual([
      { userId: 'a', setTag: { key: 'contestRank', value: '普通' } },
      { userId: 'b', setTag: { key: 'contestRank', value: '一流' } },
    ])
  })

  it('戻す更新は、今も移行先のランクにいる人だけを、移行前のランクへ戻す(移行したときの Key を使う)', () => {
    const undo = buildUndo('contestRank', moves)
    const users = [user('a', { contestRank: '普通' }), user('b', { contestRank: '一流' })]
    expect(undoUpdates(undo, users)).toEqual([
      { userId: 'a', setTag: { key: 'contestRank', value: '参加' } },
      { userId: 'b', setTag: { key: 'contestRank', value: '普通' } },
    ])
  })

  it('移行後に別のランクへ変わった人・ランクが消えた人は、戻さない(後の変更を上書きしない)', () => {
    const undo = buildUndo('contestRank', moves)
    const users = [user('a', { contestRank: '脱落' }), user('b')]
    expect(undoableEntries(undo, users)).toEqual([])
    expect(undoUpdates(undo, users)).toEqual([])
  })

  it('戻し先のランクが一覧から消えたら、戻す記録は使えない', () => {
    const undo = buildUndo('contestRank', moves)
    const full = {
      ...settings(),
      ranks: [
        { name: '参加', answerable: true },
        { name: '普通', answerable: true },
      ],
    }
    expect(isUndoValid(undo, full)).toBe(true)
    expect(isUndoValid(undo, { ...full, ranks: [{ name: '普通', answerable: true }] })).toBe(false)
    expect(isUndoValid(undo, { ...full, rankKey: 'other' })).toBe(false)
  })

  it('計画の署名は、順番に関係なく、同じ移行なら同じになる', () => {
    const a = { matched: 2, moves }
    const b = { matched: 2, moves: [...moves].reverse() }
    expect(planSignature(a)).toBe(planSignature(b))
    expect(planSignature({ matched: 1, moves: [moves[0]] })).not.toBe(planSignature(a))
  })

  it('計画の署名は、ランク名に区切り文字が含まれても衝突しない。対象人数が違えば違う', () => {
    const move = (userId: string, from: string, to: string) => ({ userId, userName: userId, from, to })
    // 旧形式 "userId:from>to" を "|" でつなぐと、どちらも "a:x>y|b:z>w" になる組み合わせ
    const a = { matched: 2, moves: [move('a', 'x', 'y'), move('b', 'z', 'w')] }
    const b = { matched: 1, moves: [move('a', 'x', 'y|b:z>w')] }
    expect(planSignature(a)).not.toBe(planSignature(b))
    expect(planSignature({ ...a, matched: 3 })).not.toBe(planSignature(a))
  })

  it('回答 Key が変わったら、判定の戻す記録は使えない', () => {
    const undo = {
      ...buildUndo('contestRank', moves),
      answers: { key: 'answer', entries: [{ userId: 'a', value: '1' }] },
    }
    expect(isUndoValid(undo, settings())).toBe(true)
    expect(isUndoValid(undo, { ...settings(), answerKey: 'other' })).toBe(false)
  })

  it('判定後の回答リセットは、判定開始時点で記録した回答のうち今も同じ値のものだけを消す', () => {
    const recorded = [
      { userId: 'a', value: '1' },
      { userId: 'b', value: '2' },
    ]
    const users = [
      user('a', { answer: '1' }), // 判定時点と同じ → 消す
      user('b', { answer: '3' }), // 判定中に変えた → 残す
      user('c', { answer: '4' }), // 判定中に届いた → 残す
    ]
    expect(judgeAnswerResetUpdates(recorded, users, 'answer')).toEqual([
      { userId: 'a', setTag: { key: 'answer', value: '' } },
    ])
  })

  it('ランク名の変更は、そのランクのユーザーだけを新しい名前にする', () => {
    const users = [user('a', { contestRank: '普通' }), user('b', { contestRank: '一流' }), user('c')]
    expect(renameUpdates(users, 'contestRank', '普通', '標準')).toEqual([
      { userId: 'a', setTag: { key: 'contestRank', value: '標準' } },
    ])
  })

  it('回答のリセットは、値のあるユーザー全員の回答 Key を空にする(ランクには触れない)', () => {
    const users = [
      user('a', { contestRank: '参加', answer: '1' }),
      user('b', { answer: '' }),
      user('c', { contestRank: '普通' }),
      user('d', { answer: 'x' }),
    ]
    expect(resetAnswerUpdates(users, 'answer')).toEqual([
      { userId: 'a', setTag: { key: 'answer', value: '' } },
      { userId: 'd', setTag: { key: 'answer', value: '' } },
    ])
  })

  it('200 件ごとに分ける', () => {
    const updates = Array.from({ length: 450 }, (_, i) => i)
    expect(chunkUpdates(updates).map((chunk) => chunk.length)).toEqual([200, 200, 50])
    expect(chunkUpdates([])).toEqual([])
  })
})

describe('defaultContestRankSettings', () => {
  it('Key は contestRank と answer、ランクは空', () => {
    expect(defaultContestRankSettings()).toEqual({
      rule: null,
      rankKey: 'contestRank',
      answerKey: 'answer',
      ranks: [],
      showUnanswerable: false,
    })
  })
})

describe('groupByRank / groupByAnswer', () => {
  const settings = {
    ...defaultContestRankSettings(),
    ranks: [
      { name: '参加', answerable: false },
      { name: '一流', answerable: true },
    ],
  }
  const users = [
    user('a', { contestRank: '一流', answer: '2' }),
    user('b', { contestRank: '一流' }),
    user('c', { contestRank: '参加' }),
    user('d', { answer: '9' }),
  ]

  it('ランクごとにまとめる', () => {
    expect(
      groupByRank(users, settings)
        .get('一流')
        ?.map((u) => u.userId)
    ).toEqual(['a', 'b'])
  })

  it('回答の値ごとにまとめる(無回答は回答可能ランクだけ)', () => {
    const ids = Object.fromEntries(
      groupByAnswer(users, settings).map((g) => [g.condition, g.users.map((u) => u.userId)])
    )
    expect(ids).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], none: ['b'], invalid: ['d'] })
  })
})

describe('個別編集', () => {
  const user = { userId: 'u1', userName: 'n', tags: { contestRank: '旧ランク', job: 'x' } }

  it('1 人分の移行を作り、同じ値なら送らない', () => {
    expect(planMemberRank(user, 'contestRank', 'A')).toEqual([
      { userId: 'u1', userName: 'n', from: '旧ランク', to: 'A' },
    ])
    expect(planMemberRank(user, 'contestRank', '旧ランク')).toEqual([])
    expect(planMemberRank({ ...user, tags: {} }, 'contestRank', '')).toEqual([])
  })

  it('ランクなしから付けた移行は、戻せる', () => {
    const undo = buildUndo('contestRank', planMemberRank({ ...user, tags: {} }, 'contestRank', 'A'))
    expect(
      isUndoValid(undo, { rankKey: 'contestRank', answerKey: 'answer', ranks: [{ name: 'A', answerable: true }] })
    ).toBe(true)
  })
})
