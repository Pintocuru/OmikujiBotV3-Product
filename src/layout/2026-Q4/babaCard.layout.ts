// products/src/layout/2026-Q4/babaCard.layout.ts
import { defineLayout } from '@/register/define/defineLayout'
import { babaCardRuntime } from '@product/ui/game/BabaCard/definition'

export const babaCardLayout = defineLayout({
  key: 'babaCard',
  loader: () => import('@product/layout/2026-Q4/BabaCard.vue'),
  uis: [babaCardRuntime],
})
