// products/src/ui/user/FlightSeat/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardFlightSeatComponents } from '@product/ui/user/FlightSeat/components/standard/register'

export const flightSeatUi = defineUi({
  kind: 'flightSeat',
  icon: 'Armchair',
  loader: () => import('@product/ui/user/FlightSeat/FlightSeat.vue'),
  editor: () => import('@product/ui/user/FlightSeat/editor/FlightSeatEditor.vue'),
  messageSpec: { bubble: 'comment', slots: {} },
  registerComponents: (select) => registerStandardFlightSeatComponents(select),
})
