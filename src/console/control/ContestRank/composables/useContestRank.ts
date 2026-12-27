// products/src/console/control/ContestRank/composables/useContestRank.ts
// ユーザーの読み込みと、ランク・回答タグの操作(移行・戻す・名称変更・回答のリセット)
// - 操作は、画面にすぐ反映してからサーバーに送り、終わったら取り直して合わせる
// - 操作を送っている間は、自動更新で画面を上書きしない
import { useI18n } from 'vue-i18n'
import { nanoid } from 'nanoid'
import { computed, ref, watch, type Ref } from 'vue'
import { useContestRankUsers } from './useContestRankUsers'
import { errorMessageOf } from '@/console/common/composables/useConsoleRefresh'
import { ApiError } from '@/manager/services/baseApiClient'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { MAX_GAME_LOGS_PER_APPEND } from '@/types/api'
import {
  buildUndo,
  chunkUpdates,
  isUndoValid,
  judgeAnswerResetUpdates,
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

/** 移行の履歴 1 件。to が空はランク未設定 */
export type RankHistoryEntry = { id: string; at: number; userName: string; from: string; to: string; cause: string }

/**
 * ランクリセットの再試行用。更新内容・ログは再試行のたびに最新状態から組み立て直し、
 * ログ ID の元になる resetId だけを引き継ぐ(先に成功したログを二重登録しないため)
 */
type PendingRankReset = { resetId: string }

/** 判定の移行は成功したが回答リセットに失敗したときの、消し残しの回答 */
type PendingAnswerReset = { key: string; entries: { userId: string; value: string }[] }

export function useContestRank(settings: Ref<ContestRankSettings>) {
  const { t } = useI18n()
  const { users, status, errorMessage, lastLoadedAt, autoRefresh, refresh, reload, actionError, busy, apply } =
    useContestRankUsers()
  /** 直前の移行を戻すための記録。1 回だけ戻せる(戻したあとは null。次の移行で更新する) */
  const lastMigration = ref<MigrationUndo | null>(null)
  /** GameLog 追記後にタグ更新が失敗した場合、同じ resetId で再試行する */
  const pendingRankReset = ref<PendingRankReset | null>(null)
  /**
   * 判定の回答リセットに失敗した場合、次回の判定は移行をやり直さず、この回答の消去だけを再試行する
   * (回答が残ったまま判定を再実行すると、同じ回答で二重に降格してしまうため)
   */
  const pendingAnswerReset = ref<PendingAnswerReset | null>(null)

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

  // --- 操作 ---

  /** 移行を実行する。移行前のランクを、戻す用に記録する(直前の 1 回だけ) */
  const applyMigration = async (moves: readonly PlannedMove[], cause: string) => {
    lastMigration.value = buildUndo(settings.value.rankKey, moves)
    const succeeded = await apply(migrationUpdates(settings.value.rankKey, moves))
    if (succeeded) addHistory(cause, moves)
    return succeeded
  }

  /**
   * 手動移行。失敗した判定・リセットの再試行待ちは捨てる
   * (移行でランク・回答の前提が変わったあとに、古い再試行を実行しないため)
   */
  const migrate = async (moves: readonly PlannedMove[], cause: string) => {
    pendingAnswerReset.value = null
    pendingRankReset.value = null
    return applyMigration(moves, cause)
  }

  /** 前回の判定で消し残した回答だけを消す (移行はしない) */
  const retryAnswerReset = async () => {
    const pending = pendingAnswerReset.value
    if (!pending) return true
    judging.value = true
    try {
      await reload()
      const succeeded = await apply(judgeAnswerResetUpdates(pending.entries, users.value, pending.key))
      if (succeeded) pendingAnswerReset.value = null
      return succeeded
    } finally {
      judging.value = false
    }
  }

  /**
   * 判定による移行をして、回答をリセットする。移行に失敗したら、回答は残す
   * 回答リセットに失敗したら、次回の判定では移行をやり直さず、回答の消去だけを再試行する(二重降格防止)
   * 消すのは判定開始時点で記録した回答のうち今も同じ値のものだけ。判定中に届いた回答は残す
   */
  const judge = async (moves: readonly PlannedMove[], cause: string) => {
    if (pendingAnswerReset.value) return retryAnswerReset()
    judging.value = true
    try {
      const { answerKey, rankKey } = settings.value
      const answers = users.value
        .map((user) => ({ userId: user.userId, value: tagValueOf(user, answerKey) ?? '' }))
        .filter((entry) => entry.value !== '')
      if (!(await applyMigration(moves, cause))) return false
      const succeeded = await apply(judgeAnswerResetUpdates(answers, users.value, answerKey))
      lastMigration.value = { ...buildUndo(rankKey, moves), answers: { key: answerKey, entries: answers } }
      if (!succeeded) pendingAnswerReset.value = { key: answerKey, entries: answers }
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
    // 戻したあとに、判定で消し残した回答を消去しない
    pendingAnswerReset.value = null
    addHistory(t('contestRank.cause.undo'), moves)
    return true
  }

  /** ランク名の変更に合わせて、そのランクのユーザーのタグ Value を変える(古い名前へは戻さないよう、戻す記録は捨てる) */
  const renameRankTags = (from: string, to: string) => {
    lastMigration.value = null
    pendingRankReset.value = null
    return apply(renameUpdates(users.value, settings.value.rankKey, from, to))
  }

  /**
   * 全ユーザーのランクをリセットする(ランク Key を空にする。回答には影響しない)
   * リセット前の状態(誰がどのランクだったか)を、先にゲームログへ残す。記録に失敗したら、リセットしない
   * リセットしたあとは、移行を戻せない(戻すと、リセット前のランクが一部だけ復活してしまうため)
   */
  const resetRanks = async (display: RankResetLogDisplay): Promise<boolean> => {
    if (busy.value) return false
    await reload()

    // 再試行でも、対象・ログ・履歴は最新状態から組み立て直す(確認表示と実行内容を合わせる)。
    // 引き継ぐのは resetId だけ。ログ ID が同じなので、先に成功したログは二重登録されない
    const resetId = pendingRankReset.value?.resetId ?? `rr-${Date.now().toString(36)}-${nanoid(8)}`
    const updates = resetRankUpdates(users.value, settings.value.rankKey)
    if (updates.length === 0) {
      pendingRankReset.value = null
      return true
    }
    const logs = buildRankResetLogs({ resetId, users: users.value, settings: settings.value, createdAt: Date.now() })
    const moves = users.value.flatMap((user) => {
      const rank = rankOf(user, settings.value)
      return rank ? [{ userName: user.userName, from: rank.name, to: '' }] : []
    })
    pendingRankReset.value = { resetId }

    busy.value = true
    actionError.value = ''
    try {
      for (const chunk of chunkUpdates(logs, MAX_GAME_LOGS_PER_APPEND)) {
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

    const succeeded = await apply(updates)
    if (succeeded) {
      lastMigration.value = null
      pendingAnswerReset.value = null
      addHistory(t('contestRank.cause.reset'), moves)
      pendingRankReset.value = null
    }
    return succeeded
  }

  /** 全ユーザーの回答 Key を空にする(ランクには影響しない。戻す対象外) */
  const resetAnswers = async () => {
    const succeeded = await apply(resetAnswerUpdates(users.value, settings.value.answerKey))
    if (succeeded) pendingAnswerReset.value = null
    return succeeded
  }

  /** 1 人の回答を変える(空は「なし」)。履歴には残さない */
  const setAnswer = (userId: string, value: string) =>
    apply([{ userId, setTag: { key: settings.value.answerKey, value } }])

  // ランクを消した・プリセットで入れ替えた・Key を変えたときは、戻し先が一覧にないランクになるため、戻す記録を捨てる
  // Key を変えたときは、旧 Key 前提の再試行待ちも捨てる
  watch(
    () => settings.value,
    (next, previous) => {
      if (lastMigration.value && !isUndoValid(lastMigration.value, next)) lastMigration.value = null
      if (previous && next.rankKey !== previous.rankKey) pendingRankReset.value = null
      if (previous && next.answerKey !== previous.answerKey) pendingAnswerReset.value = null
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
    hasPendingAnswerReset: computed(() => pendingAnswerReset.value !== null),
    retryAnswerReset,
    undoCount,
    migrate,
    undoMigration,
    renameRankTags,
    resetAnswers,
    resetRanks,
    setAnswer,
  }
}
