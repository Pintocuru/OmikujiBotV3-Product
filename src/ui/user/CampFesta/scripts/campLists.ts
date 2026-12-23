// products/src/ui/user/CampFesta/scripts/campLists.ts
// タグ値でリストへ振り分ける純粋関数
import type { UserStatsRecord } from '@/types/api'
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { CampFestaType } from '@product/types/ui'

export type CampEntry = {
  key: string
  userName: string
  profileImage: string
  comment?: string
  item?: string // itemTagKey のタグ値(アイテム名等)
  zakoshiName?: string
  timestamp?: number // コメント時刻(FesCommentsの10秒表示に使う)
}

/** コメントリストの上限(リストごと) */
export const CAMP_COMMENT_LIMIT = 50

/**
 * ユーザーリスト: 今の配信の名簿(getAll)から、タグ値が一致する人だけを新しい順に
 * 一致しない人・タグ未設定の人は表示しない。上限なし
 */
export function buildCampUserLists(users: UserStatsRecord[], settings: CampFestaType): CampEntry[][] {
  return settings.values.map((value) =>
    users
      .filter((user) => user.tags?.[settings.tagKey] === value)
      .sort((a, b) => b.lastVisit - a.lastVisit)
      .map((user) => ({
        key: user.userId,
        userName: user.userName,
        profileImage: user.profileImage,
        item: settings.itemTagKey ? user.tags?.[settings.itemTagKey] : undefined,
        zakoshiName: user.tags?.zakoshi_name,
      }))
  )
}

/**
 * コメントリスト: コメントした人のタグ値で振り分け、新しい順に50件まで
 * タグは名簿側の現在値を見る(再抽選でタグが変われば、過去コメントも移動する)
 */
export function buildCampCommentLists(
  comments: OmikenCommentType[],
  users: UserStatsRecord[],
  settings: CampFestaType
): CampEntry[][] {
  const tagByUserId = new Map(users.map((user) => [user.userId, user.tags?.[settings.tagKey]]))
  const itemByUserId = new Map(
    users.map((user) => [user.userId, settings.itemTagKey ? user.tags?.[settings.itemTagKey] : undefined])
  )
  const zakoshiByUserId = new Map(users.map((user) => [user.userId, user.tags?.zakoshi_name]))
  return settings.values.map((value) =>
    comments
      .filter((comment) => tagByUserId.get(comment.userId) === value)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, CAMP_COMMENT_LIMIT)
      .map((comment) => ({
        key: comment.id,
        userName: comment.userName,
        profileImage: comment.profileImage,
        comment: comment.comment,
        item: itemByUserId.get(comment.userId),
        zakoshiName: zakoshiByUserId.get(comment.userId),
        timestamp: comment.timestamp,
      }))
  )
}

export function buildCampLists(
  users: UserStatsRecord[],
  comments: OmikenCommentType[],
  settings: CampFestaType
): CampEntry[][] {
  return settings.isCommentList ? buildCampCommentLists(comments, users, settings) : buildCampUserLists(users, settings)
}
