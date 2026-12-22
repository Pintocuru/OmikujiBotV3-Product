// products/src/console/control/ContestRank/composables/useContestRank.test.ts
// 判定・ランクリセットの失敗時再試行が、二重降格や古い対象の実行にならないことの確認
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ref, type Ref } from 'vue'
import type { ContestRankSettings } from '../scripts/contestRank'

const state = vi.hoisted(() => ({
  users: null as unknown as Ref<any[]>,
  results: [] as boolean[],
  calls: [] as any[][],
  onApply: null as null | ((callIndex: number) => void),
}))

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
vi.mock('@/console/common/composables/useConsoleRefresh', () => ({
  errorMessageOf: (error: unknown) => String(error),
}))
vi.mock('@/manager/services/baseApiClient', () => ({
  ApiError: class extends Error {
    serverMessage = ''
  },
}))
vi.mock('@/manager/services/gameStateApi', () => ({
  gameStateApi: { appendGameLogs: vi.fn(async () => {}) },
}))
vi.mock('./useContestRankUsers', async () => {
  const { ref: vueRef } = await import('vue')
  return {
    useContestRankUsers: () => {
      state.users = vueRef<any[]>([])
      return {
        users: state.users,
        status: vueRef('ready'),
        errorMessage: vueRef(''),
        lastLoadedAt: vueRef(0),
        autoRefresh: vueRef(true),
        refresh: async () => {},
        reload: async () => state.users.value,
        actionError: vueRef(''),
        busy: vueRef(false),
        apply: async (updates: any[]) => {
          const callIndex = state.calls.length
          state.calls.push(updates)
          const succeeded = state.results.shift() ?? true
          // 失敗時は、サーバーから取り直して元の状態に戻る想定
          if (succeeded) {
            for (const update of updates) {
              const user = state.users.value.find((u: any) => u.userId === update.userId)
              if (user && update.setTag) user.tags = { ...user.tags, [update.setTag.key]: update.setTag.value }
            }
          }
          state.onApply?.(callIndex)
          return succeeded
        },
      }
    },
  }
})

import { gameStateApi } from '@/manager/services/gameStateApi'
import { useContestRank } from './useContestRank'

const settings = (): ContestRankSettings => ({
  rule: 'kakuzuke',
  rankKey: 'contestRank',
  answerKey: 'answer',
  showUnanswerable: false,
  ranks: [
    { name: '参加', answerable: false },
    { name: '一流', answerable: true },
    { name: '普通', answerable: true },
    { name: '三流', answerable: true },
  ],
})

const user = (userId: string, tags: Record<string, string>) => ({ userId, userName: `name-${userId}`, tags })

beforeEach(() => {
  state.results = []
  state.calls = []
  state.onApply = null
  vi.mocked(gameStateApi.appendGameLogs).mockClear()
})

describe('judge', () => {
  it('回答リセットに失敗した次の判定は、移行をやり直さず回答の消去だけを再試行する', async () => {
    const contest = useContestRank(ref(settings()))
    state.users.value = [
      user('a', { contestRank: '一流', answer: '1' }),
      user('b', { contestRank: '普通', answer: '2' }),
    ]
    // 判定中に b が回答を変え、c の回答が届く
    state.onApply = (callIndex) => {
      if (callIndex !== 0) return
      state.users.value[1].tags = { ...state.users.value[1].tags, answer: '3' }
      state.users.value = [...state.users.value, user('c', { contestRank: '一流', answer: '4' })]
    }
    state.results = [true, false] // 移行は成功、回答リセットは失敗
    const moves = [{ userId: 'a', userName: 'name-a', from: '一流', to: '普通' }]
    expect(await contest.judge(moves, 'judge')).toBe(false)
    // 消す対象は判定開始時点の回答のうち今も同じ値の a だけ(b の新しい回答・c の回答は残す)
    expect(state.calls[1]).toEqual([{ userId: 'a', setTag: { key: 'answer', value: '' } }])

    // 再実行: 再計画された移行(a の再降格)が渡されても、実行しない
    state.results = [true]
    const replanned = [{ userId: 'a', userName: 'name-a', from: '普通', to: '三流' }]
    expect(await contest.judge(replanned, 'judge')).toBe(true)
    expect(state.calls).toHaveLength(3)
    expect(state.calls[2]).toEqual([{ userId: 'a', setTag: { key: 'answer', value: '' } }])
    expect(state.users.value[0].tags.contestRank).toBe('普通')
  })
})

describe('resetRanks', () => {
  it('再試行では最新状態で組み立て直し、ログ ID は引き継ぐ', async () => {
    const contest = useContestRank(ref(settings()))
    state.users.value = [user('a', { contestRank: '一流' }), user('b', { contestRank: '普通' })]
    const display = { label: 'label', scoreLabel: 'score', itemLabel: 'item' }

    state.results = [false] // ログ追記は成功、タグ更新は失敗
    expect(await contest.resetRanks(display)).toBe(false)
    const firstLogs = vi.mocked(gameStateApi.appendGameLogs).mock.calls[0][1] as { id: string }[]
    expect(firstLogs.map((log) => log.id.split(':')[1])).toEqual(['a', 'b'])

    // 失敗後に c がランクを得た状態で再試行する
    state.users.value = [...state.users.value, user('c', { contestRank: '三流' })]
    state.results = [true]
    expect(await contest.resetRanks(display)).toBe(true)

    const retryLogs = vi.mocked(gameStateApi.appendGameLogs).mock.calls[1][1] as { id: string }[]
    // c も記録され、resetId は同じ(先に成功した a・b のログはサーバー側で二重登録されない)
    expect(retryLogs.map((log) => log.id.split(':')[1])).toEqual(['a', 'b', 'c'])
    expect(retryLogs[0].id.split(':')[0]).toBe(firstLogs[0].id.split(':')[0])
    expect(state.calls.at(-1)?.map((update) => update.userId)).toEqual(['a', 'b', 'c'])
  })
})
