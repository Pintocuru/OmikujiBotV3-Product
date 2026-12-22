// products/src/console/control/ContestRank/scripts/contestRank.ts
// コンテストランクの判断と組み立て(画面・通信を持たない)
// - ランク: 順序付き配列。ユーザーのタグ(ランク Key)の Value がランク名
// - 回答: ユーザーのタグ(回答 Key)の Value が 1〜4。空・未設定は無回答
// - 移行: 左右へ N 段階。ランク条件と回答条件の両方に当てはまるユーザーだけを動かす
import { USER_TAG_KEY_MAX_LENGTH, USER_TAG_VALUE_MAX_LENGTH } from '@/types/api'
import type { UserListItemType, UserStatsUpdateType } from '@/types/api'

export const DEFAULT_RANK_KEY = 'contestRank'
export const DEFAULT_ANSWER_KEY = 'answer'

/** 回答の Value(わんコメとの連携を考慮し、1〜4 固定) */
export const ANSWER_VALUES = [1, 2, 3, 4] as const
export type AnswerValue = (typeof ANSWER_VALUES)[number]
/** 回答条件。'none' は無回答(Key 未設定・空) */
export type AnswerCondition = AnswerValue | 'none'
export const ANSWER_CONDITIONS: readonly AnswerCondition[] = [...ANSWER_VALUES, 'none']

/** この人数以上を一度に移行するときは、確認ダイアログを出す */
export const CONFIRM_MIN_USERS = 2

export const RANK_NAME_MAX_LENGTH = USER_TAG_VALUE_MAX_LENGTH
export const TAG_KEY_MAX_LENGTH = USER_TAG_KEY_MAX_LENGTH

export type RankDefinition = {
  name: string
  /** このランクのユーザーが回答できるか(ランクを移行できるかとは独立) */
  answerable: boolean
}

/**
 * 判定ルール
 * - kakuzuke: 不正解・無回答は 1 段下がる
 * - survival: 正解は 1 段進む。不正解・無回答は左端(敗退)へ。敗者復活は左端の正解者が戻る
 */
export const CONTEST_RULES = ['kakuzuke', 'survival'] as const
export type ContestRule = (typeof CONTEST_RULES)[number]

export type ContestRankSettings = {
  /** null は判定ルールなし(手動の移行だけ) */
  rule: ContestRule | null
  rankKey: string
  answerKey: string
  /** 並び順が、左右移行の基準 */
  ranks: RankDefinition[]
  /** 回答できるランクにいない人も、回答に表示するか(既定は表示しない) */
  showUnanswerable: boolean
}

export const defaultContestRankSettings = (): ContestRankSettings => ({
  rule: null,
  rankKey: DEFAULT_RANK_KEY,
  answerKey: DEFAULT_ANSWER_KEY,
  ranks: [],
  showUnanswerable: false,
})

// ---- 入力の検証 ----
export type KeyError = 'empty' | 'tooLong' | 'reserved' | 'same'
export type RankNameError = 'empty' | 'tooLong' | 'duplicate'

/** タグ Key の検証。otherKey は、もう一方の Key(ランク Key と回答 Key は別にする) */
export function validateTagKey(key: string, otherKey: string): KeyError | null {
  if (key.trim() === '') return 'empty'
  if (key.length > TAG_KEY_MAX_LENGTH) return 'tooLong'
  if (key === '__proto__') return 'reserved' // サーバーが弾く Key
  if (key === otherKey) return 'same'
  return null
}

/** ランク名の検証。renaming を渡すと、そのランク自身との重複は許す */
export function validateRankName(
  name: string,
  ranks: readonly RankDefinition[],
  renaming?: string
): RankNameError | null {
  if (name.trim() === '') return 'empty'
  if (name.length > RANK_NAME_MAX_LENGTH) return 'tooLong'
  if (ranks.some((rank) => rank.name === name && rank.name !== renaming)) return 'duplicate'
  return null
}

// ---- ランク定義の編集(元の設定は変えず、新しい設定を返す) ----
export function addRank(settings: ContestRankSettings, name: string): ContestRankSettings {
  if (validateRankName(name, settings.ranks) !== null) return settings
  return { ...settings, ranks: [...settings.ranks, { name, answerable: false }] }
}

export function removeRank(settings: ContestRankSettings, name: string): ContestRankSettings {
  return { ...settings, ranks: settings.ranks.filter((rank) => rank.name !== name) }
}

export function renameRank(settings: ContestRankSettings, from: string, to: string): ContestRankSettings {
  if (validateRankName(to, settings.ranks, from) !== null) return settings
  return { ...settings, ranks: settings.ranks.map((rank) => (rank.name === from ? { ...rank, name: to } : rank)) }
}

export function setRankAnswerable(
  settings: ContestRankSettings,
  name: string,
  answerable: boolean
): ContestRankSettings {
  return { ...settings, ranks: settings.ranks.map((rank) => (rank.name === name ? { ...rank, answerable } : rank)) }
}

// ---- ユーザーの読み取り ----
/** タグの値。タグがなければ undefined('constructor' などの継承プロパティは読まない) */
export function tagValueOf(user: Pick<UserListItemType, 'tags'>, key: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(user.tags, key) ? user.tags[key] : undefined
}

/** ユーザーの登録済みランク。Key 未設定・未登録の Value は null(移行の対象外) */
export function rankOf(
  user: Pick<UserListItemType, 'tags'>,
  settings: Pick<ContestRankSettings, 'rankKey' | 'ranks'>
): RankDefinition | null {
  const value = tagValueOf(user, settings.rankKey)
  if (value === undefined) return null
  return settings.ranks.find((rank) => rank.name === value) ?? null
}

/** 回答の読み取り。Key 未設定・空は無回答('none')、1〜4 以外は不正(null) */
export function parseAnswer(raw: string | undefined): AnswerCondition | null {
  if (raw === undefined || raw === '') return 'none'
  const match = ANSWER_VALUES.find((value) => String(value) === raw)
  return match ?? null
}

/** ランクごとの人数(登録済みランクだけ) */
export function countByRank(
  users: readonly Pick<UserListItemType, 'tags'>[],
  settings: Pick<ContestRankSettings, 'rankKey' | 'ranks'>
): Map<string, number> {
  const counts = new Map(settings.ranks.map((rank) => [rank.name, 0]))
  for (const user of users) {
    const rank = rankOf(user, settings)
    if (rank) counts.set(rank.name, (counts.get(rank.name) ?? 0) + 1)
  }
  return counts
}

type TaggedUser = Pick<UserListItemType, 'tags'>

/** ランクごとのユーザー(登録済みランクだけ) */
export function groupByRank<T extends TaggedUser>(
  users: readonly T[],
  settings: Pick<ContestRankSettings, 'rankKey' | 'ranks'>
): Map<string, T[]> {
  const groups = new Map<string, T[]>(settings.ranks.map((rank) => [rank.name, []]))
  for (const user of users) {
    const rank = rankOf(user, settings)
    if (rank) groups.get(rank.name)?.push(user)
  }
  return groups
}

export type AnswerGroup<T> = { condition: AnswerCondition | 'invalid'; users: T[] }

/**
 * 回答の値ごとのユーザー。1〜4 と範囲外は、値を持つ全員
 * 無回答は、回答可能ランクの人だけ(コメントしただけの人を並べないため)
 */
export function groupByAnswer<T extends TaggedUser>(
  users: readonly T[],
  settings: ContestRankSettings
): AnswerGroup<T>[] {
  const groups: AnswerGroup<T>[] = [...ANSWER_CONDITIONS, 'invalid' as const].map((condition) => ({
    condition,
    users: [],
  }))
  for (const user of users) {
    const condition = parseAnswer(tagValueOf(user, settings.answerKey)) ?? 'invalid'
    if (condition === 'none' && !rankOf(user, settings)?.answerable) continue
    groups.find((group) => group.condition === condition)?.users.push(user)
  }
  return groups
}

/** 回答 Key に値(空以外)を持つユーザーの数 */
export function countAnswered(users: readonly Pick<UserListItemType, 'tags'>[], answerKey: string): number {
  return users.filter((user) => (tagValueOf(user, answerKey) ?? '') !== '').length
}

// ---- 移行 ----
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
