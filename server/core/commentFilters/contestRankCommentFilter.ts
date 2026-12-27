// products/server/core/commentFilters/contestRankCommentFilter.ts
// 格付けチェック用コメントフィルター
// - contestRank が「映す価値なし」のユーザーのコメントは消す
// - contestRank が「三流」のユーザーは、表示名を zakoshiName タグの値にする
// - それ以外はそのまま通す
// 名簿への記録はフィルターより前に原文で済むため、console 側の名前は元のまま残る
import type { CommentFilter } from '@server/core/commentFilters'
import { contestRank as ja } from '@product/i18n/console/ja/contestRank'

/** ランクを入れるタグキー (ContestRank の既定。プリセット JSON と合わせる) */
export const CONTEST_RANK_TAG_KEY = 'contestRank'
/** 三流のときに使う名前を入れるタグキー (プリセット JSON・campLists.ts と合わせる) */
export const ZAKOSHI_NAME_TAG_KEY = 'zakoshiName'

// ランク名はプリセットの表示名そのものがタグ値になるため、ja の定義を正とする
const { third, worthless } = ja.presets.kakuzukeCheck.ranks

export const contestRankCommentFilter: CommentFilter = async (comment, { getTag }) => {
  const rank = await getTag(CONTEST_RANK_TAG_KEY)
  if (rank === worthless) return false
  if (rank !== third) return comment

  const zakoshiName = await getTag(ZAKOSHI_NAME_TAG_KEY)
  if (!zakoshiName) return comment

  // 表示に効く名前フィールドを揃えて差し替える (表示側は displayName / nickname を優先する)
  comment.data.name = zakoshiName
  if (comment.data.displayName !== undefined) comment.data.displayName = zakoshiName
  if (comment.data.nickname !== undefined) comment.data.nickname = zakoshiName
  return comment
}
