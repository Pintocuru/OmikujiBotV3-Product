// products/src/ui/user/LuckyDraw/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { LuckyDrawSlotMap } from '@product/types/generator/scripts/BotMessageSlotMap'
import { registerStandardLuckyDrawComponents } from '@product/ui/user/LuckyDraw/components/standard/register'

export const luckyDrawUi = defineUi({
  kind: 'luckyDraw',
  icon: 'Gift',
  loader: () => import('@product/ui/user/LuckyDraw/LuckyDraw.vue'),
  editor: () => import('@product/ui/user/LuckyDraw/editor/LuckyDrawEditor.vue'),
  messageSpec: { bubble: false, slots: LuckyDrawSlotMap },
  registerComponents: (select) => registerStandardLuckyDrawComponents(select),
})
