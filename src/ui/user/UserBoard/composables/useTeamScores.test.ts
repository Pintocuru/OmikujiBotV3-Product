// products/src/ui/user/UserBoard/composables/useTeamScores.test.ts
// チーム得点の読み取り口: appStore があるときは userStatsSync.teamScores、ない (Editor プレビュー) ときは空。
import { describe, expect, it, vi } from 'vitest'
import { shallowReactive } from 'vue'

const appStoreState = vi.hoisted(() => ({ store: undefined as any }))

vi.mock('@/generator/stores/useAppStore', () => ({
  useAppStore: () => {
    if (!appStoreState.store) throw new Error('appStore is not provided')
    return appStoreState.store
  },
}))

import { useTeamScores } from './useTeamScores'

describe('useTeamScores', () => {
  it('appStore がない (Editor プレビュー) ときは、空で、エラーにもならない', () => {
    appStoreState.store = undefined

    const teamScores = useTeamScores()
    expect(teamScores.value).toEqual({})
  })

  it('appStore があるときは、userStatsSync.teamScores を返す (変わると追従する)', () => {
    const store = shallowReactive<{ current: Record<string, number> }>({ current: {} })
    appStoreState.store = {
      userStatsSync: {
        get teamScores() {
          return store.current
        },
      },
    }

    const teamScores = useTeamScores()
    expect(teamScores.value).toEqual({})

    store.current = { success: 30 }
    expect(teamScores.value).toEqual({ success: 30 })
  })
})
