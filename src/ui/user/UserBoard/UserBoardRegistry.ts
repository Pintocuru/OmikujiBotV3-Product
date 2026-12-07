// products/src/ui/user/UserBoard/UserBoardRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from '@/ui/common/uiComponentRegistry'
import type { BoardComponent } from '@product/types/ui'

const UI_NAME = 'userBoard'

/** チーム数の決め方: none = チームを使わない / server = コンソールのチーム設定 (サーバー) に従う / fixed2 = 2 チーム固定 */
export type TeamMode = 'none' | 'server' | 'fixed2'

/** この UI 固有のメタ。 */
type Meta = {
  descriptionKey: string // エディターの選択肢に出す説明の i18n キー
  hasLimit: boolean // 表示件数(limit)の設定を使うか
  teamMode: TeamMode // チーム数の決め方 (チーム数は保存設定ではなく、サーバーのチーム設定が正)
  hasTeamCharacters: boolean // チームのキャラクター(characters)の設定を使うか
}

// 登録に必要な共通型
export type UserBoardComponent = UiComponentDefinition<Meta>
export type UserBoardComponentSets = UiComponentSets<Meta>

// 共通 UI コンポーネント登録
export const registerUserBoardComponents = (sets: UserBoardComponentSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getUserBoardComponentSets = () => getUiComponentSets<Meta>(UI_NAME)
export const getUserBoardComponent = (id: string) => getUiComponent<Meta>(UI_NAME, id)

/** 登録済みの ID かどうか */
export const isKnownBoardComponent = (id: string): id is BoardComponent => hasUiComponent(UI_NAME, id)
