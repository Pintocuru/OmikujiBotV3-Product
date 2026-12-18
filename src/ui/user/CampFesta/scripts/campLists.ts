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
      .map((user) => ({ key: user.userId, userName: user.userName, profileImage: user.profileImage }))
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
        timestamp: comment.timestamp,
      }))
  )
}

export function buildCampLists(
  users: UserStatsRecord[],
  comments: OmikenCommentType[],
  settings: CampFestaType
): CampEntry[][] {
  return settings.isCommentList
    ? buildCampCommentLists(comments, users, settings)
    : buildCampUserLists(users, settings)
}

/** エディタープレビュー用のダミー */
export function buildPreviewLists(groupCount = 2): CampEntry[][] {
  const names = [['ひなた', 'さくら', 'あおい'], ['ゆうと', 'みお'], ['れん', 'そら'], ['はる']]
  return names.slice(0, groupCount).map((list, i) =>
    list.map((userName, j) => ({ key: `preview-${i}-${j}`, userName, profileImage: '' }))
  )
}

/** エディタープレビュー用のダミーコメント(属性ごとの最新1件) */
export function buildPreviewCommentLists(groupCount = 2): CampEntry[][] {
  const comments = ['いい子だと思う!', '悪い子かも…', '三つ目!', '四つ目!']
  return comments.slice(0, groupCount).map((comment, i) => [
    { key: `preview-comment-${i}`, userName: 'ひなた', profileImage: '', comment, timestamp: Date.now() },
  ])
}
