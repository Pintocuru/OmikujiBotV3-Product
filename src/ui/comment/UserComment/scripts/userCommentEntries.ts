// products/src/ui/comment/UserComment/scripts/userCommentEntries.ts
import type { BotMessageBubbleType } from '@product/types/generator'
import type { UserCommentSide, UserCommentType } from '@product/types/ui'
import { resolveCommentName, resolveCommentTitle } from './userCommentName'
import { createSideLocker, resolveCommentSide, type SideLocker } from './userCommentSide'

/** 1件分の表示内容(元コメント + おみくじ結果) */
export type UserCommentEntry = {
  id: string
  name: string
  title: string // 二つ名(表示しないときは空)
  comment: string // 元コメント(ユーザー入力。HTML として扱わない)
  reply: string // おみくじ結果(BOT が作る文面)
  side: UserCommentSide // 置く側(tag による振り分け。振り分けなしは left)
}

/** UsersConsole の操作結果のうち、この UI が使う分(合成ビュー UserStatsRecord の一部) */
export type UserCommentUser = { title: string; tags: Record<string, string> }

export type UserCommentSettings = Pick<
  UserCommentType,
  'maxItems' | 'nameMode' | 'showTitle' | 'sideTagKey' | 'leftTagValues'
>

/**
 * BotMessage を表示用に変換する。
 * - origin(元コメント)がないメッセージは対象外(comment イベント以外)
 * - 新しいものから maxItems 件を、古い順で返す
 * - lookup: userId から二つ名・tag を引く(見つからなければ null)
 * - locker: 置く側を最初の表示で固定する(省略時は毎回判定する)
 */
export function buildEntries(
  messages: BotMessageBubbleType[],
  settings: UserCommentSettings,
  lookup: (userId: string) => UserCommentUser | null = () => null,
  locker: SideLocker = createSideLocker()
): UserCommentEntry[] {
  const shown = messages
    .flatMap((message) => (message.origin ? [{ message, origin: message.origin }] : []))
    .slice(-settings.maxItems)
  locker.keep(shown.map(({ message }) => message.id))

  return shown.map(({ message, origin }) => {
    const user = lookup(origin.userId)
    return {
      id: message.id,
      name: resolveCommentName(origin, settings.nameMode),
      title: resolveCommentTitle(user?.title, settings.showTitle),
      comment: origin.comment,
      reply: message.bubble.message,
      side: locker.get(message.id, () => resolveCommentSide(user?.tags, settings.sideTagKey, settings.leftTagValues)),
    }
  })
}
