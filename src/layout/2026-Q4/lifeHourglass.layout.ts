// products/src/layout/2026-Q4/lifeHourglass.layout.ts
import { defineLayout } from '@/register/define/defineLayout'
import { lifeHourglassRuntime } from '@product/ui/counter/LifeHourglass/definition'

export const lifeHourglassLayout = defineLayout({
  key: 'lifeHourglass',
  loader: () => import('@product/layout/2026-Q4/LifeHourglass.vue'),
  uis: [lifeHourglassRuntime],
})
