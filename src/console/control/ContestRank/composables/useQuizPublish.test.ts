// products/src/console/control/ContestRank/composables/useQuizPublish.test.ts
// 起動時に公開中が残っていたら自動で非公開にすること（幽霊表示の防止）の確認
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

const mocks = vi.hoisted(() => ({
  load: vi.fn(),
  save: vi.fn(),
}))

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
vi.mock('@product/manager/services/liveStateApi', () => ({
  liveStateApi: { load: mocks.load, save: mocks.save },
  LiveStateConflictError: class extends Error {},
}))
vi.mock('@/console/common/composables/useConsoleRefresh', () => ({
  errorMessageOf: (e: unknown) => (e instanceof Error ? e.message : String(e)),
}))

import { useQuizPublish } from './useQuizPublish'

const flushAll = async () => {
  for (let i = 0; i < 10; i++) await nextTick()
}

const publishedValue = {
  v: 1,
  data: { question: '問題文', choices: ['A', 'B'], highlight: null },
}

beforeEach(() => {
  mocks.load.mockReset()
  mocks.save.mockReset()
})

describe('useQuizPublish', () => {
  it('起動時に公開中が残っていたら自動で非公開にする', async () => {
    mocks.load.mockResolvedValue({ changed: true, value: publishedValue, rev: 3 })
    mocks.save.mockResolvedValue({ rev: 4 })
    const { published, ready, error } = useQuizPublish()
    await flushAll()
    expect(ready.value).toBe(true)
    expect(published.value).toBeNull()
    expect(error.value).toBe('')
    expect(mocks.save).toHaveBeenCalledTimes(1)
    expect(mocks.save.mock.calls[0][1]).toEqual({
      v: 1,
      data: { question: '', choices: [], highlight: null },
    })
    expect(mocks.save.mock.calls[0][2]).toBe(3)
  })

  it('起動時に非公開なら何も保存しない', async () => {
    mocks.load.mockResolvedValue({ changed: true, value: null, rev: 1 })
    const { published, ready } = useQuizPublish()
    await flushAll()
    expect(ready.value).toBe(true)
    expect(published.value).toBeNull()
    expect(mocks.save).not.toHaveBeenCalled()
  })

  it('自動非公開に失敗したら公開中表示のままエラーを出す', async () => {
    mocks.load.mockResolvedValue({ changed: true, value: publishedValue, rev: 3 })
    mocks.save.mockRejectedValue(new Error('保存失敗'))
    const { published, error } = useQuizPublish()
    await flushAll()
    expect(published.value?.question).toBe('問題文')
    expect(error.value).toBe('保存失敗')
  })
})
