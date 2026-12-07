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
export const boardComponentSets = {
  standard: ['ranking'],
  teams: ['teamBar', 'teamScore', 'teamRanking'],
  battle: ['battleBar', 'battleVersus'],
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
  limit: z.number().min(1).max(30).default(10).catch(10), // ranking の表示件数
  teamCount: z.number().int().min(1).max(8).default(2).catch(2), // チームランキングの表示チーム数
  characters: z.array(UserBoardCharacterSchema).max(8).default([]), // チームのキャラクター(チーム色の順 = TEAM_COLOR_ORDER に割り当てる。未設定のチームは色ドット)
})
export type UserBoardType = z.infer<typeof UserBoardSchema>
