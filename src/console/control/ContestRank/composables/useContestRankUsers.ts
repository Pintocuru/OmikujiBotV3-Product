// products/src/console/control/ContestRank/composables/useContestRankUsers.ts
// ContestRank のユーザー一覧同期とタグ更新
// 楽観的に画面へ反映し、通信完了後にサーバーの内容へ合わせる
import { ref } from 'vue'
import { userStatsApi } from '@/manager/services/userStatsApi'
import type { UserListItemType, UserStatsUpdateType } from '@/types/api'
import { errorMessageOf, useConsoleRefresh } from '@/console/common/composables/useConsoleRefresh'
import { chunkUpdates } from '../scripts/contestRank'

const REFRESH_INTERVAL_MS = 3000

/** 更新のうち setTag だけを、手元のユーザー一覧に反映する */
const applySetTags = (users: UserListItemType[], updates: readonly UserStatsUpdateType[]): UserListItemType[] => {
  const tags = new Map<string, { key: string; value: string }[]>()
  for (const update of updates) {
    if (!update.setTag) continue
    tags.set(update.userId, [...(tags.get(update.userId) ?? []), update.setTag])
  }
  if (tags.size === 0) return users
  return users.map((user) => {
    const changes = tags.get(user.userId)
    if (!changes) return user
    const next = { ...user.tags }
    for (const { key, value } of changes) next[key] = value
    return { ...user, tags: next }
  })
}

export function useContestRankUsers() {
  const users = ref<UserListItemType[]>([])
  const actionError = ref('')
  const busy = ref(false)
  let pending = 0

  const { status, errorMessage, lastLoadedAt, autoRefresh, refresh } = useConsoleRefresh({
    intervalMs: REFRESH_INTERVAL_MS,
    load: async (isStale) => {
      if (pending > 0) return false
      const response = await userStatsApi.loadUsers()
      if (pending > 0 || isStale()) return false
      users.value = response.users
    },
  })

  /** 操作の直前に、最新のユーザーを取り直す */
  const reload = async (): Promise<UserListItemType[]> => {
    await refresh()
    return users.value
  }

  /** 画面を先に変えてから送信し、完了後に取り直す */
  const apply = async (updates: UserStatsUpdateType[]): Promise<boolean> => {
    if (updates.length === 0) return true
    pending += 1
    busy.value = true
    actionError.value = ''
    users.value = applySetTags(users.value, updates)
    let succeeded = false
    try {
      for (const chunk of chunkUpdates(updates)) await userStatsApi.updateUserStats(chunk)
      succeeded = true
    } catch (error) {
      actionError.value = errorMessageOf(error)
    } finally {
      pending -= 1
      busy.value = pending > 0
    }
    await refresh()
    return succeeded
  }

  return { users, status, errorMessage, lastLoadedAt, autoRefresh, refresh, reload, actionError, busy, apply }
}
