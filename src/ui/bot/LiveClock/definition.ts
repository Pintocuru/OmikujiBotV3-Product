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
  // 表示は slots のみ(commentBubble 以外の UI は bubble を使わない)。投稿は投稿stepが担う
  messageSpec: { bubble: false, slots: LiveClockSlotKeys, postSlots: ['message'] },
  registerComponents: (select) => registerStandardClockComponents(select),
})
