// products/src/ui/comment/UserComment/UserCommentRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from '@/ui/common/uiComponentRegistry'
import type { UserCommentComponent } from '@product/types/ui'

const UI_NAME = 'userComment'

// 登録に必要な共通型(この UI 固有のメタはなし)
export type UserCommentComponentDefinition = UiComponentDefinition
export type UserCommentComponentDefinitionSets = UiComponentSets

// 共通 UI コンポーネント登録
export const registerUserCommentComponents = (sets: UserCommentComponentDefinitionSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getUserCommentComponentSets = () => getUiComponentSets(UI_NAME)
export const getUserCommentComponent = (id: string) => getUiComponent(UI_NAME, id)

/** 登録済みの ID かどうか */
export const isKnownUserCommentComponent = (id: string): id is UserCommentComponent => hasUiComponent(UI_NAME, id)
