// products/src/console/control/ContestRank/scripts/contestRankDefinitions.ts
// ランク設定・定義の編集と入力検証
import { USER_TAG_KEY_MAX_LENGTH, USER_TAG_VALUE_MAX_LENGTH } from '@/types/api'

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
