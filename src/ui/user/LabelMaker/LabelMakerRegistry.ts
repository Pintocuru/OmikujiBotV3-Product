// products/src/ui/user/LabelMaker/LabelMakerRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from "@/ui/common/uiComponentRegistry";
import type { LabelMakerComponent } from "@product/types/ui";

const UI_NAME = "labelMaker";

// 登録に必要な共通型
export type LabelMakerUiComponent = UiComponentDefinition;
export type LabelMakerUiComponentSets = UiComponentSets;

// 共通 UI コンポーネント登録
export const registerLabelMakerComponents = (
  sets: LabelMakerUiComponentSets,
  select: ReadonlySet<string>,
) => registerUiComponents(UI_NAME, sets, select);
export const getLabelMakerComponentSets = () => getUiComponentSets(UI_NAME);
export const getLabelMakerComponent = (id: string) =>
  getUiComponent(UI_NAME, id);

/** 登録済みの ID かどうか */
export const isKnownLabelMakerComponent = (
  id: string,
): id is LabelMakerComponent => hasUiComponent(UI_NAME, id);
