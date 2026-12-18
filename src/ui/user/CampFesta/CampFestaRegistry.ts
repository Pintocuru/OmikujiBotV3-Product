// products/src/ui/user/CampFesta/CampFestaRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from '@/ui/common/uiComponentRegistry'
import type { CampFestaComponent } from '@product/types/ui'

const UI_NAME = 'campFesta'

export type CampFestaUiComponent = UiComponentDefinition
export type CampFestaUiComponentSets = UiComponentSets

export const registerCampFestaComponents = (sets: CampFestaUiComponentSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getCampFestaComponentSets = () => getUiComponentSets(UI_NAME)
export const getCampFestaComponent = (id: string) => getUiComponent(UI_NAME, id)
export const isKnownCampFestaComponent = (id: string): id is CampFestaComponent => hasUiComponent(UI_NAME, id)
