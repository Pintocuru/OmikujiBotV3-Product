// products/src/types/ui/user/UserBoardSchema.ts
import { normalizedObject } from '@/types/core'
import { CharacterColorSchema } from '@/types/OmikujiData/assets/CharacterSchema'
import { z } from 'zod'

/**
 * ユーザーボード UserBoard
 * LiveConsole で操作した、ユーザーの得点・チームを表示する
 */
// UserBoard のコンポーネントセット
// - standard: 個人ランキング
// - teams: チームの得点・チーム別ランキング
// - motif: 個人の得点を、物や動きに見立てて見せる (駅伝・座布団)
export const boardComponentSets = {
  standard: ['ranking', 'podium', 'rankingStrip'],
  teams: ['teamBar', 'teamScore', 'teamRanking'],
  battle: ['battleBar', 'battleVersus'],
  motif: ['ekiden', 'zabuton'],
} as const

export type BoardComponentSets = typeof boardComponentSets
export type BoardComponentSet = keyof BoardComponentSets

// セット別の ID 型
export type BoardComponentOf<S extends BoardComponentSet> = BoardComponentSets[S][number]

// 全 ID
export type BoardComponent = BoardComponentOf<BoardComponentSet>

// チームに割り当てるキャラクター(キャラクターと表情。アニメーションは表情のデータに従う)
export const UserBoardCharacterSchema = z.object({
  characterKey: z.string().default('').catch(''),
  iconKey: z.string().default('default').catch('default'),
})
export type UserBoardCharacterType = z.infer<typeof UserBoardCharacterSchema>

export const UserBoardSchema = z.object({
  component: z.string().min(1).default('ranking').catch('ranking'), // 表示するコンポーネント(保存データは文字列。未同梱の ID も保持する。空文字は ranking に戻す)
  color: normalizedObject(CharacterColorSchema, 'ui.UserBoard.color'),
  limit: z.number().min(1).max(30).default(10).catch(10), // 個人の得点を並べる表示 (ranking / rankingStrip / ekiden / zabuton) の表示件数
  // チーム数はここでは持たない。コンソールのチーム設定 (サーバーの TeamSettings.teamCount) が正で、表示はそれに従う
  characters: z.array(UserBoardCharacterSchema).max(8).default([]), // チームのキャラクター(チーム色の順 = TEAM_COLOR_ORDER に割り当てる。未設定のチームは色ドット)
})
export type UserBoardType = z.infer<typeof UserBoardSchema>
