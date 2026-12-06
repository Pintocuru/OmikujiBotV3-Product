// products/src/ui/comment/UserComment/scripts/userCommentEntries.ts
import type { BotMessageBubbleType } from '@product/types/generator'
import type { UserCommentType } from '@product/types/ui'
import { resolveCommentName, resolveCommentTitle } from './userCommentName'

/** 1件分の表示内容(元コメント + おみくじ結果) */
export type UserCommentEntry = {
  id: string
  name: string
  title: string // 二つ名(未設定なら空)
  comment: string // 元コメント(ユーザー入力。HTML として扱わない)
  reply: string // おみくじ結果(BOT が作る文面)
}

/** UsersConsole の操作結果のうち、この UI が使う分(合成ビュー UserStatsRecord の一部) */
export type UserCommentUser = { title: string }

export type UserCommentSettings = Pick<UserCommentType, 'maxItems' | 'nameMode'>

/**
 * BotMessage を表示用に変換する。
 * - origin(元コメント)がないメッセージは対象外(comment イベント以外)
 * - 新しいものから maxItems 件を、古い順で返す
 * - lookup: userId から二つ名を引く(見つからなければ null)
 */
export function buildEntries(
  messages: BotMessageBubbleType[],
  settings: UserCommentSettings,
  lookup: (userId: string) => UserCommentUser | null = () => null
): UserCommentEntry[] {
  return messages
    .flatMap((message) => (message.origin ? [{ message, origin: message.origin }] : []))
    .slice(-settings.maxItems)
    .map(({ message, origin }) => ({
      id: message.id,
      name: resolveCommentName(origin, settings.nameMode),
      title: resolveCommentTitle(lookup(origin.userId)?.title),
      comment: origin.comment,
      reply: message.bubble.message,
    }))
}
