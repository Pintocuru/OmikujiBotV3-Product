// products/src/ui/game/DeadAir/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardDeadAirComponents } from '@product/ui/game/DeadAir/components/standard/register'

export const deadAirUi = defineUi({
  kind: 'deadAir',
  icon: 'Bomb',
  loader: () => import('@product/ui/game/DeadAir/DeadAir.vue'),
  editor: () => import('@product/ui/game/DeadAir/editor/DeadAirEditor.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: (select) => registerStandardDeadAirComponents(select),
})
