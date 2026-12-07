// products/src/ui/user/UserBoard/composables/useWinner.test.ts
// 優勝状態の読み取り口: appStore があるときは userStatsSync.winner、ない (Editor プレビュー) ときは null。
import { describe, expect, it, vi } from 'vitest'
import { shallowReactive } from 'vue'

const appStoreState = vi.hoisted(() => ({ store: undefined as any }))

vi.mock('@/generator/stores/useAppStore', () => ({
  useAppStore: () => {
    if (!appStoreState.store) throw new Error('appStore is not provided')
    return appStoreState.store
  },
}))

import { useWinner } from './useWinner'

describe('useWinner', () => {
  it('appStore がない (Editor プレビュー) ときは、優勝は null で、エラーにもならない', () => {
    appStoreState.store = undefined

    const winner = useWinner()
    expect(winner.value).toBeNull()
  })

  it('appStore があるときは、userStatsSync.winner を返す (変わると追従する)', () => {
    const winnerValue = { team: 'success', userId: null, declaredAt: 1000 }
    const store = shallowReactive<{ current: typeof winnerValue | null }>({ current: null })
    appStoreState.store = {
      userStatsSync: {
        get winner() {
          return store.current
        },
      },
    }

    const winner = useWinner()
    expect(winner.value).toBeNull()

    store.current = winnerValue
    expect(winner.value).toEqual(winnerValue)
  })
})
