// products/src/ui/bot/PromptCard/PromptCardRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from '@/ui/common/uiComponentRegistry'
import type { PromptCardComponent, PromptCardType } from '@product/types/ui'

const UI_NAME = 'promptCard'

/** 各コンポーネントが Selector から受け取る props */
export type PromptCardComponentProps = {
  settings: PromptCardType
  /** slots line1〜line8 の値(未指定は空文字)。standardは先頭2行、slotReelは空を詰めて全行使う */
  lines: string[]
  messageId: string
}

export type PromptCardComponentDefinition = UiComponentDefinition
export type PromptCardUiComponentSets = UiComponentSets

export const registerPromptCardComponents = (sets: PromptCardUiComponentSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getPromptCardComponentSets = () => getUiComponentSets(UI_NAME)
export const getPromptCardComponent = (id: string) => getUiComponent(UI_NAME, id)
export const isKnownPromptCardComponent = (id: string): id is PromptCardComponent => hasUiComponent(UI_NAME, id)
