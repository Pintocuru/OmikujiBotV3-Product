// products/src/ui/user/FlightSeat/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardFlightSeatComponents } from '@product/ui/user/FlightSeat/components/standard/register'

export const flightSeatUi = defineUi({
  kind: 'flightSeat',
  icon: 'Armchair',
  loader: () => import('@product/ui/user/FlightSeat/FlightSeat.vue'),
  editor: () => import('@product/ui/user/FlightSeat/editor/FlightSeatEditor.vue'),
  // 本文も slots も使わず、ユーザーの到着だけを受け取る
  messageSpec: { bubble: false, slots: [], acceptsEmptyMessage: true },
  registerComponents: (select) => registerStandardFlightSeatComponents(select),
})
