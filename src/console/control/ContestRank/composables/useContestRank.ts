// products/src/console/control/ContestRank/composables/useContestRank.ts
// ユーザーの読み込みと、ランク・回答タグの操作(移行・戻す・名称変更・回答のリセット)
// - 操作は、画面にすぐ反映してからサーバーに送り、終わったら取り直して合わせる
// - 操作を送っている間は、自動更新で画面を上書きしない
import { nanoid } from 'nanoid'
import { computed, ref, watch, type Ref } from 'vue'
import { ApiError } from '@/manager/services/baseApiClient'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { userStatsApi } from '@/manager/services/userStatsApi'
import {
  MAX_GAME_LOGS_PER_APPEND,
  type GameLogType,
  type UserListItemType,
  type UserStatsUpdateType,
} from '@/types/api'
import { errorMessageOf, useConsoleRefresh } from '@/console/common/composables/useConsoleRefresh'
import {
  buildUndo,
  chunkUpdates,
  isUndoValid,
  migrationUpdates,
  rankOf,
  renameUpdates,
  resetAnswerUpdates,
  resetRankUpdates,
  restorableAnswers,
  restoreAnswerUpdates,
  tagValueOf,
  undoableEntries,
  undoUpdates,
  type ContestRankSettings,
  type MigrationUndo,
  type PlannedMove,
} from '../scripts/contestRank'
import { buildRankResetLogs, CONTEST_RANK_EVENT_KEY, type RankResetLogDisplay } from '../scripts/rankResetLog'

const REFRESH_INTERVAL_MS = 3000

/** 移行の履歴 1 件。to が空はランク未設定 */
export type RankHistoryEntry = { id: string; at: number; userName: string; from: string; to: string; cause: string }

type PendingRankReset = {
  updates: UserStatsUpdateType[]
  logs: GameLogType[]
  moves: { userName: string; from: string; to: string }[]
}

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
  /** GameLog 追記後にタグ更新が失敗した場合、同じログ ID で再試行する */
  const pendingRankReset = ref<PendingRankReset | null>(null)

  /** この画面で行った移行の履歴(新しい順。画面を閉じると消える) */
  const history = ref<RankHistoryEntry[]>([])
  const addHistory = (cause: string, moves: readonly { userName: string; from: string; to: string }[]) => {
    const at = Date.now()
    history.value = [
      ...moves.map(({ userName, from, to }) => ({ id: nanoid(8), at, userName, from, to, cause })),
      ...history.value,
    ]
  }
  /** 判定は複数回の送信になるため、終わるまで次の操作を止める */
  const judging = ref(false)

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
  const migrate = async (moves: readonly PlannedMove[], cause: string) => {
    lastMigration.value = buildUndo(settings.value.rankKey, moves)
    const succeeded = await apply(migrationUpdates(settings.value.rankKey, moves))
    if (succeeded) addHistory(cause, moves)
    return succeeded
  }

  /** 判定による移行をして、回答をリセットする。移行に失敗したら、回答は残す */
  const judge = async (moves: readonly PlannedMove[], cause: string) => {
    judging.value = true
    try {
      const { answerKey, rankKey } = settings.value
      const answers = users.value
        .map((user) => ({ userId: user.userId, value: tagValueOf(user, answerKey) ?? '' }))
        .filter((entry) => entry.value !== '')
      if (!(await migrate(moves, cause))) return false
      const succeeded = await apply(resetAnswerUpdates(users.value, answerKey))
      lastMigration.value = { ...buildUndo(rankKey, moves), answers: { key: answerKey, entries: answers } }
      return succeeded
    } finally {
      judging.value = false
    }
  }

  /**
   * 直前の移行を、移行前のランクへ戻す。戻したあとは、もう一度は戻せない
   * 最新のユーザーを取り直し、今も移行先のランクにいる人だけ戻す(移行後に変えられたランクは上書きしない)
   * 判定を戻すときは、消した回答も復元する
   */
  const undoMigration = async () => {
    const undo = lastMigration.value
    if (!undo) return true
    const latest = await reload()
    const names = new Map(latest.map((user) => [user.userId, user.userName]))
    const moves = undoableEntries(undo, latest).map((entry) => ({
      userName: names.get(entry.userId) ?? entry.userId,
      from: entry.to,
      to: entry.from,
    }))
    const updates = undoUpdates(undo, latest)
    const answerUpdates = restoreAnswerUpdates(undo, latest)
    if (!(await apply(updates))) return false
    if (!(await apply(answerUpdates))) return false
    lastMigration.value = null
    addHistory('戻す', moves)
    return true
  }

  /** ランク名の変更に合わせて、そのランクのユーザーのタグ Value を変える(古い名前へは戻さないよう、戻す記録は捨てる) */
  const renameRankTags = (from: string, to: string) => {
    lastMigration.value = null
    return apply(renameUpdates(users.value, settings.value.rankKey, from, to))
  }

  /**
   * 全ユーザーのランクをリセットする(ランク Key を空にする。回答には影響しない)
   * リセット前の状態(誰がどのランクだったか)を、先にゲームログへ残す。記録に失敗したら、リセットしない
   * リセットしたあとは、移行を戻せない(戻すと、リセット前のランクが一部だけ復活してしまうため)
   */
  const resetRanks = async (display: RankResetLogDisplay): Promise<boolean> => {
    if (busy.value) return false

    // 途中で失敗して再実行するときは、同じログ ID・同じ更新内容を使う。
    // これにより、先に成功した GameLog のチャンクを二重登録しない。
    if (!pendingRankReset.value) {
      const updates = resetRankUpdates(users.value, settings.value.rankKey)
      if (updates.length === 0) return true

      const createdAt = Date.now()
      pendingRankReset.value = {
        updates,
        logs: buildRankResetLogs({
          resetId: `rr-${createdAt.toString(36)}-${nanoid(8)}`,
          users: users.value,
          settings: settings.value,
          createdAt,
        }),
        moves: users.value.flatMap((user) => {
          const rank = rankOf(user, settings.value)
          return rank ? [{ userName: user.userName, from: rank.name, to: '' }] : []
        }),
      }
    }

    const pendingReset = pendingRankReset.value
    if (!pendingReset) return false
    busy.value = true
    actionError.value = ''
    try {
      for (const chunk of chunkUpdates(pendingReset.logs, MAX_GAME_LOGS_PER_APPEND)) {
        await gameStateApi.appendGameLogs(CONTEST_RANK_EVENT_KEY, chunk, display)
      }
    } catch (error) {
      actionError.value =
        error instanceof ApiError && error.serverMessage
          ? `${errorMessageOf(error)}: ${error.serverMessage}`
          : errorMessageOf(error)
      busy.value = false
      return false
    }
    busy.value = false

    const succeeded = await apply(pendingReset.updates)
    if (succeeded) {
      lastMigration.value = null
      addHistory('リセット', pendingReset.moves)
      pendingRankReset.value = null
    }
    return succeeded
  }

  /** 全ユーザーの回答 Key を空にする(ランクには影響しない。戻す対象外) */
  const resetAnswers = () => apply(resetAnswerUpdates(users.value, settings.value.answerKey))

  /** 1 人の回答を変える(空は「なし」)。履歴には残さない */
  const setAnswer = (userId: string, value: string) =>
    apply([{ userId, setTag: { key: settings.value.answerKey, value } }])

  // ランクを消した・プリセットで入れ替えた・Key を変えたときは、戻し先が一覧にないランクになるため、戻す記録を捨てる
  watch(
    () => settings.value,
    (next) => {
      if (lastMigration.value && !isUndoValid(lastMigration.value, next)) lastMigration.value = null
    },
    { deep: true }
  )

  /** 戻せる人数(今も移行先のランクにいる人だけ。0 は戻せない) */
  const undoCount = computed(() => {
    const undo = lastMigration.value
    if (!undo) return 0
    const targets = [...undoableEntries(undo, users.value), ...restorableAnswers(undo, users.value)]
    return new Set(targets.map((entry) => entry.userId)).size
  })

  return {
    users,
    status,
    errorMessage,
    lastLoadedAt,
    autoRefresh,
    refresh,
    reload,
    actionError,
    busy: computed(() => busy.value || judging.value),
    history,
    judge,
    undoCount,
    migrate,
    undoMigration,
    renameRankTags,
    resetAnswers,
    resetRanks,
    setAnswer,
  }
}
