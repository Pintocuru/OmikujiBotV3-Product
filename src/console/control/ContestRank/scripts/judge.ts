// products/src/console/control/ContestRank/scripts/judge.ts
// 正解の番号から、判定による移行の計画を作る(画面・通信を持たない)
import type { UserListItemType } from '@/types/api'
import {
  parseAnswer,
  rankOf,
  tagValueOf,
  type AnswerValue,
  type ContestRankSettings,
  type ContestRule,
  type MigrationPlan,
  type PlannedMove,
} from './contestRank'

/** question: 通常の問題 / revival: 敗者復活の問題 */
export type JudgeKind = 'question' | 'revival'

type JudgeUser = Pick<UserListItemType, 'userId' | 'userName' | 'tags'>

/**
 * 判定の計画。matched は判定の対象になった人数
 * - 通常の問題: 回答可能ランクの人が対象。正解以外(無回答・範囲外を含む)は不正解
 * - 敗者復活: 左端(敗退)の正解者が、残っている人のうち一番下の回答可能ランクへ戻る
 *   (残っている人がいなければ、最初の回答可能ランク)
 */
export function planJudge(
  users: readonly JudgeUser[],
  settings: ContestRankSettings,
  rule: ContestRule,
  kind: JudgeKind,
  correct: AnswerValue
): MigrationPlan {
  const { ranks } = settings
  const moves: PlannedMove[] = []
  let matched = 0
  if (kind === 'revival' && rule !== 'survival') return { matched, moves }

  const indexOf = (user: JudgeUser) => {
    const rank = rankOf(user, settings)
    return rank ? ranks.indexOf(rank) : -1
  }
  /** 勝ち残りの左端は敗退。回答可能でも、通常の問題の対象にしない */
  const isPlaying = (index: number) => index >= (rule === 'survival' ? 1 : 0) && ranks[index].answerable

  let revivalIndex = -1
  if (kind === 'revival') {
    const alive = users.map(indexOf).filter(isPlaying)
    revivalIndex = alive.length > 0 ? Math.min(...alive) : ranks.findIndex((_, index) => isPlaying(index))
    if (revivalIndex < 0) return { matched, moves }
  }

  for (const user of users) {
    const from = indexOf(user)
    const isCorrect = parseAnswer(tagValueOf(user, settings.answerKey)) === correct
    let to = from
    if (kind === 'revival') {
      if (from !== 0) continue
      matched += 1
      if (isCorrect) to = revivalIndex
    } else {
      if (!isPlaying(from)) continue
      matched += 1
      if (rule === 'kakuzuke') to = isCorrect ? from : Math.min(ranks.length - 1, from + 1)
      else to = isCorrect ? Math.min(ranks.length - 1, from + 1) : 0
    }
    if (to !== from) {
      moves.push({ userId: user.userId, userName: user.userName, from: ranks[from].name, to: ranks[to].name })
    }
  }
  return { matched, moves }
}
