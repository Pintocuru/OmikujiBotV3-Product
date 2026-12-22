// products/src/console/control/ContestRank/scripts/contestRankGrouping.ts
// ユーザーのランク・回答タグの読み取りと集計
import type { UserListItemType } from '@/types/api'
import {
  ANSWER_CONDITIONS,
  ANSWER_VALUES,
  type ContestRankSettings,
  type RankDefinition,
  type AnswerCondition,
} from './contestRankDefinitions'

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
