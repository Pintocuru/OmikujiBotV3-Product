// products/src/types/ui/comment/UserCommentSchema.ts
import { z } from 'zod'

/**
 * ユーザーコメント UserComment
 * - おみくじ(イベント)が反応したコメントと、その結果を、レス風に縦に積んで表示する
 * - コメント本文は BotMessage の origin、結果は bubble.message から取る
 */
// 名前の表示のしかた
export const userCommentNameModes = ['userName', 'anonymous'] as const
export type UserCommentNameMode = (typeof userCommentNameModes)[number]

export const USER_COMMENT_MAX_ITEMS = 30 // maxItems の上限

// コメントを置く側(tag による振り分け)
export const userCommentSides = ['left', 'right'] as const
export type UserCommentSide = (typeof userCommentSides)[number]

export const UserCommentSchema = z.object({
  // TODO:他のUIと同じく、component を入れたい
  maxItems: z.number().int().min(1).max(USER_COMMENT_MAX_ITEMS).default(8).catch(8), // 同時に表示する件数(新しいものから)
  nameMode: z.enum(userCommentNameModes).default('userName').catch('userName'), // userName = ユーザー名 / anonymous = 名無しさん + ID
  showTitle: z.boolean().default(true).catch(true), // 二つ名(UsersConsole の title)を【】で名前の前に出す
  sideTagKey: z.string().max(50).default('').catch(''), // 左右の振り分けに使う tag の key (空 = 振り分けなし)
  leftTagValues: z.string().max(200).default('').catch(''), // 左に置く tag の値(,・、・改行区切り)。空 = その key の tag がある人を左に置く
})
export type UserCommentType = z.infer<typeof UserCommentSchema>
