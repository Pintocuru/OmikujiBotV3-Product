// products/src/ui/bot/PromptCard/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { PromptCardSlotKeys } from '@product/types/generator/scripts/BotMessageSlotMap'
import { registerStandardPromptCardComponents } from '@product/ui/bot/PromptCard/components/standard/register'
import { registerSeasonPromptCardComponents } from '@product/ui/bot/PromptCard/components/season/register'
import { registerSlotPromptCardComponents } from '@product/ui/bot/PromptCard/components/slot/register'

export const promptCardUi = defineUi({
  kind: 'promptCard',
  icon: 'ClipboardPaste',
  loader: () => import('@product/ui/bot/PromptCard/PromptCard.vue'),
  editor: {
    editor: () => import('@product/ui/bot/PromptCard/editor/PromptCardEditor.vue'),
    preview: () => import('@product/ui/bot/PromptCard/editor/PromptCardMessagePreview.vue'),
  },
  // 表示は slots のみ。投稿は投稿stepが担う
  messageSpec: { bubble: false, slots: PromptCardSlotKeys, postSeparator: '\n' },
  registerComponents: (select) => {
    registerStandardPromptCardComponents(select)
    registerSeasonPromptCardComponents(select)
    registerSlotPromptCardComponents(select)
  },
})
