// products/src/ui/counter/SnipeTimer/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { SnipeTimerSlotKeys } from '@product/types/generator/scripts/BotMessageSlotMap'
import { registerStandardSnipeTimerComponents } from '@product/ui/counter/SnipeTimer/components/standard/register'

export const snipeTimerUi = defineUi({
  kind: 'snipeTimer',
  icon: 'Timer',
  loader: () => import('@product/ui/counter/SnipeTimer/SnipeTimer.vue'),
  editor: () => import('@product/ui/counter/SnipeTimer/editor/SnipeTimerEditor.vue'),
  messageSpec: { bubble: false, slots: SnipeTimerSlotKeys },
  registerComponents: (select) => registerStandardSnipeTimerComponents(select),
})
