// products/src/console/control/ContestRank/scripts/contestRankUpdates.ts
// ランク・回答タグの更新データと移行取り消し記録
import type { UserListItemType, UserStatsUpdateType } from '@/types/api'
import type { ContestRankSettings } from './contestRankDefinitions'
import type { MigrationPlan, PlannedMove } from './contestRankPlanning'
import { rankOf, tagValueOf } from './contestRankGrouping'

// ---- 送る更新の組み立て(タグは key 単位の置換 setTag で送る。他のタグは変えない) ----
const setTagUpdate = (userId: string, key: string, value: string): UserStatsUpdateType => ({
  userId,
  setTag: { key, value },
})

export const migrationUpdates = (rankKey: string, moves: readonly PlannedMove[]): UserStatsUpdateType[] =>
  moves.map((move) => setTagUpdate(move.userId, rankKey, move.to))

/** 直前の移行を戻すための記録(移行前のランクと、移行先のランク) */
export type MigrationUndo = {
  rankKey: string
  entries: { userId: string; from: string; to: string }[]
  /** 判定で消した回答(戻すときに、回答も復元する) */
  answers?: { key: string; entries: { userId: string; value: string }[] }
}

export const buildUndo = (rankKey: string, moves: readonly PlannedMove[]): MigrationUndo => ({
  rankKey,
  entries: moves.map((move) => ({ userId: move.userId, from: move.from, to: move.to })),
})

/**
 * 戻せる記録だけを返す。移行後にシナリオ側などでランクを変えた人は、後の変更を上書きしないよう除く
 * (今も移行先のランクにいる人だけ戻す)
 */
export function undoableEntries(
  undo: MigrationUndo,
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[]
): MigrationUndo['entries'] {
  const current = new Map(users.map((user) => [user.userId, tagValueOf(user, undo.rankKey)]))
  return undo.entries.filter((entry) => current.get(entry.userId) === entry.to)
}

/**
 * 戻す記録が、今の設定でも使えるか(ランクなしへは、いつでも戻せる)
 * 戻し先のランクが一覧にないとき(削除・プリセット入れ替え)と、
 * ランク Key・回答 Key が変わったとき(旧 Key へ戻しても画面に出ない)は使えない
 */
export const isUndoValid = (
  undo: MigrationUndo,
  settings: Pick<ContestRankSettings, 'rankKey' | 'answerKey' | 'ranks'>
): boolean =>
  undo.rankKey === settings.rankKey &&
  (undo.answers === undefined || undo.answers.key === settings.answerKey) &&
  undo.entries.every((entry) => entry.from === '' || settings.ranks.some((rank) => rank.name === entry.from))

export const undoUpdates = (
  undo: MigrationUndo,
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[]
): UserStatsUpdateType[] =>
  undoableEntries(undo, users).map((entry) => setTagUpdate(entry.userId, undo.rankKey, entry.from))

/**
 * 移行の計画の中身を、比較用の文字列にする(確認した内容と、実行直前の内容が同じか見るため)
 * ランク名・userId に区切り文字が含まれても衝突しないよう、JSON で組み立てる。対象人数も含める
 */
export const planSignature = (plan: MigrationPlan): string =>
  JSON.stringify([
    plan.matched,
    plan.moves
      .map((move) => [move.userId, move.from, move.to])
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
  ])

/** ランク名の変更に合わせて、そのランクのユーザーのタグ Value を変える更新 */
export function renameUpdates(
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[],
  rankKey: string,
  from: string,
  to: string
): UserStatsUpdateType[] {
  return users
    .filter((user) => tagValueOf(user, rankKey) === from)
    .map((user) => setTagUpdate(user.userId, rankKey, to))
}

/**
 * 回答タグのリセット: 全ユーザーの回答 Key を空にする(Key 自体は残る。空は無回答として扱う)
 * ランク・回答可能設定には関係なく、ランク情報には影響しない
 */
export function resetAnswerUpdates(
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[],
  answerKey: string
): UserStatsUpdateType[] {
  return users
    .filter((user) => (tagValueOf(user, answerKey) ?? '') !== '')
    .map((user) => setTagUpdate(user.userId, answerKey, ''))
}

/**
 * 判定後の回答リセット: 判定開始時点で記録した回答のうち、今も同じ値のものだけを空にする
 * 判定中に届いた新しい回答・判定中に変えられた回答は、次の問題の回答として残す
 */
export function judgeAnswerResetUpdates(
  recorded: readonly { userId: string; value: string }[],
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[],
  answerKey: string
): UserStatsUpdateType[] {
  const current = new Map(users.map((user) => [user.userId, tagValueOf(user, answerKey) ?? '']))
  return recorded
    .filter((entry) => entry.value !== '' && current.get(entry.userId) === entry.value)
    .map((entry) => setTagUpdate(entry.userId, answerKey, ''))
}

/**
 * ランクのリセット: ランク Key に値(空以外)を持つ全ユーザーの、ランク Key を空にする(ランク未設定になる)
 * 登録されていないランク名の値も、空になる。回答には影響しない
 */
export function resetRankUpdates(
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[],
  rankKey: string
): UserStatsUpdateType[] {
  return users
    .filter((user) => (tagValueOf(user, rankKey) ?? '') !== '')
    .map((user) => setTagUpdate(user.userId, rankKey, ''))
}

/** update-user-stats は 1 回で最大 200 ユーザー。それを超える分を分ける */
export function chunkUpdates<T>(updates: readonly T[], size = 200): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < updates.length; i += size) chunks.push(updates.slice(i, i + size))
  return chunks
}

/** 消した回答のうち、復元できるもの(今の回答が空の人だけ。新しい回答は上書きしない) */
export function restorableAnswers(
  undo: MigrationUndo,
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[]
): { userId: string; value: string }[] {
  if (!undo.answers) return []
  const { key, entries } = undo.answers
  const current = new Map(users.map((user) => [user.userId, tagValueOf(user, key) ?? '']))
  return entries.filter((entry) => current.get(entry.userId) === '')
}

export const restoreAnswerUpdates = (
  undo: MigrationUndo,
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[]
): UserStatsUpdateType[] =>
  restorableAnswers(undo, users).map((entry) => setTagUpdate(entry.userId, undo.answers!.key, entry.value))

// ---- 個別編集 ----
/** 1 人のランクを変える移行。同じ値への変更は空(送らない)。to が空はランクなし */
export function planMemberRank(
  user: Pick<UserListItemType, 'userId' | 'userName' | 'tags'>,
  rankKey: string,
  to: string
): PlannedMove[] {
  const from = tagValueOf(user, rankKey) ?? ''
  return from === to ? [] : [{ userId: user.userId, userName: user.userName, from, to }]
}
