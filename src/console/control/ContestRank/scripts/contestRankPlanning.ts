// ランク移行の条件・計画
import type { UserListItemType } from '@/types/api'
import type { AnswerCondition, ContestRankSettings, RankDefinition } from './contestRankDefinitions'
import { parseAnswer, rankOf, tagValueOf } from './contestRankGrouping'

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
