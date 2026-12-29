// products/src/console/control/ContestRank/scripts/answerCounts.ts
// 配信画面の QuizChoice に出す、選択肢ごとの回答人数。
// Console の回答欄に合わせて、回答できるランクの人だけを数える
import { parseAnswer, rankOf, tagValueOf } from './contestRankGrouping'
import type { ContestRankSettings } from './contestRankDefinitions'
import type { UserListItemType } from '@/types/api'

/** 戻り値は [1 の人数, 2 の人数, 3 の人数, 4 の人数] */
export function countAnswers(
  users: readonly Pick<UserListItemType, 'tags'>[],
  settings: ContestRankSettings
): number[] {
  const counts = [0, 0, 0, 0]
  for (const user of users) {
    if (!rankOf(user, settings)?.answerable) continue
    const index = Number(parseAnswer(tagValueOf(user, settings.answerKey))) - 1
    if (index >= 0 && index < counts.length) counts[index] = (counts[index] ?? 0) + 1
  }
  return counts
}
