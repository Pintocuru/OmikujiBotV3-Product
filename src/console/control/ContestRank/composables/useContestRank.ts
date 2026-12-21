// products/src/console/control/ContestRank/composables/useContestRank.ts
// ユーザーの読み込みと、ランク・回答タグの操作(移行・戻す・名称変更・回答のリセット)
// - 操作は、画面にすぐ反映してからサーバーに送り、終わったら取り直して合わせる
// - 操作を送っている間は、自動更新で画面を上書きしない
import { computed, ref, type Ref } from 'vue'
import { userStatsApi } from '@/manager/services/userStatsApi'
import type { UserListItemType, UserStatsUpdateType } from '@/types/api'
import { errorMessageOf, useConsoleRefresh } from '@/console/common/composables/useConsoleRefresh'
import {
  buildUndo,
  chunkUpdates,
  migrationUpdates,
  renameUpdates,
  resetAnswerUpdates,
  undoUpdates,
  type ContestRankSettings,
  type MigrationUndo,
  type PlannedMove,
} from '../scripts/contestRank'

const REFRESH_INTERVAL_MS = 3000

/** 更新のうち setTag だけを、手元のユーザー一覧に反映する(画面を先に変えるため) */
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

export function useContestRank(settings: Ref<ContestRankSettings>) {
  const users = ref<UserListItemType[]>([])
  const actionError = ref('') // 操作の失敗 (画面は残したまま、メッセージだけ出す)
  const busy = ref(false)
  /** 直前の移行を戻すための記録。1 回だけ戻せる(戻したあとは null。次の移行で更新する) */
  const lastMigration = ref<MigrationUndo | null>(null)

  let pending = 0

  const { status, errorMessage, lastLoadedAt, autoRefresh, refresh } = useConsoleRefresh({
    intervalMs: REFRESH_INTERVAL_MS,
    load: async (isStale) => {
      if (pending > 0) return false
      const response = await userStatsApi.loadUsers()
      // 取得中に操作が始まっていたり、新しい取得が始まっていたら、古い内容で上書きしない
      if (pending > 0 || isStale()) return false
      users.value = response.users
    },
  })

  /** 操作の直前に、最新のユーザーを取り直す(画面の内容が古いまま移行しないため) */
  const reload = async (): Promise<UserListItemType[]> => {
    await refresh()
    return users.value
  }

  /** 画面を先に変えて、サーバーに送る。終わったらサーバーの内容に取り直す。成功したら true */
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

  // --- 操作 ---

  /** 移行を実行する。移行前のランクを、戻す用に記録する(直前の 1 回だけ) */
  const migrate = (moves: readonly PlannedMove[]) => {
    lastMigration.value = buildUndo(settings.value.rankKey, moves)
    return apply(migrationUpdates(settings.value.rankKey, moves))
  }

  /** 直前の移行を、移行前のランクへ戻す。戻したあとは、もう一度は戻せない */
  const undoMigration = () => {
    const undo = lastMigration.value
    if (!undo) return Promise.resolve(true)
    lastMigration.value = null
    return apply(undoUpdates(undo))
  }

  /** ランク名の変更に合わせて、そのランクのユーザーのタグ Value を変える */
  const renameRankTags = (from: string, to: string) =>
    apply(renameUpdates(users.value, settings.value.rankKey, from, to))

  /** 全ユーザーの回答 Key を空にする(ランクには影響しない。戻す対象外) */
  const resetAnswers = () => apply(resetAnswerUpdates(users.value, settings.value.answerKey))

  const undoCount = computed(() => lastMigration.value?.entries.length ?? 0)

  return {
    users,
    status,
    errorMessage,
    lastLoadedAt,
    autoRefresh,
    refresh,
    reload,
    actionError,
    busy,
    undoCount,
    migrate,
    undoMigration,
    renameRankTags,
    resetAnswers,
  }
}
