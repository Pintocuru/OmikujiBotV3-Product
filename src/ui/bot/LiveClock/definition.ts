// products/src/ui/bot/LiveClock/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { LiveClockSlotKeys } from '@product/types/generator/scripts/BotMessageSlotMap'
import { registerStandardClockComponents } from '@product/ui/bot/LiveClock/components/standard/register'

export const liveClockUi = defineUi({
  kind: 'liveClock',
  icon: 'Clock',
  loader: () => import('@product/ui/bot/LiveClock/LiveClock.vue'),
  editor: {
    editor: () => import('@product/ui/bot/LiveClock/editor/LiveClockEditor.vue'),
    preview: () => import('@product/ui/bot/LiveClock/editor/LiveClockMessagePreview.vue'),
  },
  // 投稿の既定は OFF
  messageSpec: { slots: LiveClockSlotKeys, postSlots: ['message'] },
  registerComponents: (select) => registerStandardClockComponents(select),
})
