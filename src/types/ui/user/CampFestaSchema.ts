// products/src/types/ui/user/CampFestaSchema.ts
import { z } from 'zod'

/**
 * CampFesta
 * タグの特定keyの値で、1〜4つのリストへユーザーを振り分けて表示する
 * (陣営 camp + 祭り festa。最初の用途はクリスマスの SantaHands)
 */
export const campFestaComponentSets = {
  standard: ['standard', 'fesComments'],
  season: ['ratingCheck', 'santaHands'],
} as const

export type CampFestaComponentSets = typeof campFestaComponentSets
export type CampFestaComponentSet = keyof CampFestaComponentSets
export type CampFestaComponentOf<S extends CampFestaComponentSet> = CampFestaComponentSets[S][number]
export type CampFestaComponent = CampFestaComponentOf<CampFestaComponentSet>

export const CampFestaSchema = z.object({
  component: z.string().min(1).default('fesComments').catch('fesComments'),
  tagKey: z.string().min(1).default('santa').catch('santa'), // 見るタグのkey
  itemTagKey: z.string().default('').catch(''), // 追加情報(アイテム等)として表示するタグのkey。空なら表示しない
  // リストごとのタグ値。1〜4個(グループ数はエディターで設定)
  values: z.array(z.string()).min(1).max(4).default(['good', 'bad']).catch(['good', 'bad']),
  isCommentList: z.boolean().default(false).catch(false), // false=ユーザーリスト / true=コメントリスト
})
export type CampFestaType = z.infer<typeof CampFestaSchema>
