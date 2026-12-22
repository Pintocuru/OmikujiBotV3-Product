// 移行計画・取り消し・ユーザー更新データの組み立て
import type { UserListItemType, UserStatsUpdateType } from '@/types/api'
import type { AnswerCondition, ContestRankSettings, RankDefinition } from './contestRankDefinitions'
import { parseAnswer, rankOf, tagValueOf } from './contestRankGrouping'

export type MigrationDirection = 'left' | 'right'

export type MigrationOptions = {
  direction: MigrationDirection
  steps: number
  /** 移行対象のランク(ランク単位。ユーザー単位ではない) */
  sourceRanks: ReadonlySet<string>
  /** 回答条件。空なら回答では絞り込まない */
  answerConditions: ReadonlySet<AnswerCondition>
}

export type PlannedMove = { userId: string; userName: string; from: string; to: string }

export type MigrationPlan = {
  /** 条件に当てはまるユーザー数(端に留まって動かない人を含む) */
  matched: number
  /** 実際にランクが変わるユーザー */
  moves: PlannedMove[]
}

/** 段数は 1 以上の整数にそろえる */
export const normalizeSteps = (steps: number): number => (Number.isFinite(steps) ? Math.max(1, Math.floor(steps)) : 1)

/**
 * 回答条件に当てはまるか。条件がなければ常に当てはまる
 * 条件があるときは、回答不可ランク・不正な回答 Value は当てはまらない
 */
export function matchesAnswerConditions(
  user: Pick<UserListItemType, 'tags'>,
  rank: RankDefinition,
  answerKey: string,
  conditions: ReadonlySet<AnswerCondition>
): boolean {
  if (conditions.size === 0) return true
  if (!rank.answerable) return false
  const answer = parseAnswer(tagValueOf(user, answerKey))
  return answer !== null && conditions.has(answer)
}

/** 移行の計画を作る。ランク Key 未設定・未登録ランクのユーザーは対象外。範囲外へは配列の端に留める */
export function planMigration(
  users: readonly Pick<UserListItemType, 'userId' | 'userName' | 'tags'>[],
  settings: ContestRankSettings,
  options: MigrationOptions
): MigrationPlan {
  const steps = normalizeSteps(options.steps)
  const offset = options.direction === 'left' ? -steps : steps
  const last = settings.ranks.length - 1
  const indexOf = new Map(settings.ranks.map((rank, index) => [rank.name, index]))

  let matched = 0
  const moves: PlannedMove[] = []
  for (const user of users) {
    const rank = rankOf(user, settings)
    if (!rank || !options.sourceRanks.has(rank.name)) continue
    if (!matchesAnswerConditions(user, rank, settings.answerKey, options.answerConditions)) continue
    matched += 1
    const toIndex = Math.min(last, Math.max(0, (indexOf.get(rank.name) ?? 0) + offset))
    const to = settings.ranks[toIndex].name
    if (to !== rank.name) moves.push({ userId: user.userId, userName: user.userName, from: rank.name, to })
  }
  return { matched, moves }
}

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

/** 戻す記録が、今のランク一覧でも使えるか(ランクなしへは、いつでも戻せる)。戻し先のランクが一覧にないとき(削除・プリセット入れ替え)は使えない */
export const isUndoValid = (undo: MigrationUndo, settings: Pick<ContestRankSettings, 'rankKey' | 'ranks'>): boolean =>
  undo.rankKey === settings.rankKey &&
  undo.entries.every((entry) => entry.from === '' || settings.ranks.some((rank) => rank.name === entry.from))

export const undoUpdates = (
  undo: MigrationUndo,
  users: readonly Pick<UserListItemType, 'userId' | 'tags'>[]
): UserStatsUpdateType[] =>
  undoableEntries(undo, users).map((entry) => setTagUpdate(entry.userId, undo.rankKey, entry.from))

/** 移行の計画の中身を、比較用の文字列にする(確認した内容と、実行直前の内容が同じか見るため) */
export const planSignature = (plan: MigrationPlan): string =>
  plan.moves
    .map((move) => `${move.userId}:${move.from}>${move.to}`)
    .sort()
    .join('|')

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
