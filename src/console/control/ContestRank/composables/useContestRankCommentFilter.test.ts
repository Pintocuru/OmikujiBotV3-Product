// products/src/console/control/ContestRank/composables/useContestRankCommentFilter.test.ts
// 企画の外でコメントが消えないこと(既定 OFF・解除の送信)の確認
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import type { ContestRankSettings } from '../scripts/contestRank'

const mocks = vi.hoisted(() => ({
  setRules: vi.fn(async () => {}),
  unmount: [] as (() => void)[],
}))

vi.mock('vue', async (importOriginal) => ({
  ...(await importOriginal<typeof import('vue')>()),
  onBeforeUnmount: (hook: () => void) => mocks.unmount.push(hook),
}))
vi.mock('@/manager/services/commentFilterApi', () => ({ commentFilterApi: { setRules: mocks.setRules } }))
vi.mock('../scripts/heartbeat', () => ({ startHeartbeat: () => () => {} }))

import { useContestRankCommentFilter } from './useContestRankCommentFilter'

const settings = () =>
  ref<ContestRankSettings>({
    rule: 'kakuzuke',
    rankKey: 'contestRank',
    answerKey: 'answer',
    showUnanswerable: false,
    ranks: [{ name: '映す価値なし', answerable: false }],
  })
const flushAll = async () => {
  for (let i = 0; i < 5; i++) await nextTick()
}
const sentCounts = () => mocks.setRules.mock.calls.map((call) => (call as unknown as [string, unknown[]])[1].length)

beforeEach(() => {
  mocks.setRules.mockClear()
  mocks.unmount = []
})

describe('useContestRankCommentFilter', () => {
  it('OFF のままなら、開いても閉じても何も送らない', async () => {
    useContestRankCommentFilter(settings())
    mocks.unmount.forEach((hook) => hook())
    await flushAll()
    expect(mocks.setRules).not.toHaveBeenCalled()
  })

  it('ON で登録し、閉じると解除する', async () => {
    const { enabled } = useContestRankCommentFilter(settings())
    enabled.value = true
    await flushAll()
    mocks.unmount.forEach((hook) => hook())
    await flushAll()
    expect(sentCounts()).toEqual([1, 0])
  })

  it('格付け以外に切り替えると OFF に戻して解除する', async () => {
    const source = settings()
    const { enabled } = useContestRankCommentFilter(source)
    enabled.value = true
    await flushAll()
    source.value = { ...source.value, rule: 'survival' }
    await flushAll()
    expect(enabled.value).toBe(false)
    expect(sentCounts().at(-1)).toBe(0)
  })
})
