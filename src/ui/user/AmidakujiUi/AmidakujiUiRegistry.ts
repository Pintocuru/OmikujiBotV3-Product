// products/src/ui/user/AmidakujiUi/AmidakujiUiRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from '@/ui/common/uiComponentRegistry'
// ID 型(スキーマ側)と名前が同じになるため、別名で import する
import type { AmidakujiUiComponent as AmidakujiUiComponentId } from '@product/types/ui'

const UI_NAME = 'amidakujiUi'

/** この UI 固有のメタ。現状はなし。 */
type Meta = object

// 登録に必要な共通型
export type AmidakujiUiUiComponent = UiComponentDefinition<Meta>
export type AmidakujiUiUiComponentSets = UiComponentSets<Meta>

// 共通 UI コンポーネント登録
export const registerAmidakujiUiComponents = (sets: AmidakujiUiUiComponentSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getAmidakujiUiComponentSets = () => getUiComponentSets<Meta>(UI_NAME)
export const getAmidakujiUiComponent = (id: string) => getUiComponent<Meta>(UI_NAME, id)

/** 登録済みの ID かどうか */
export const isKnownAmidakujiUiComponent = (id: string): id is AmidakujiUiComponentId => hasUiComponent(UI_NAME, id)
