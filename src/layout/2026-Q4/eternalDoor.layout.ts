// products/src/layout/2026-Q4/eternalDoor.layout.ts
import { defineLayout } from '@/register/define/defineLayout'
import { eternalDoorRuntime } from '@product/ui/game/EternalDoor/definition'

export const eternalDoorLayout = defineLayout({
  key: 'eternalDoor',
  loader: () => import('@product/layout/2026-Q4/EternalDoor.vue'),
  uis: [eternalDoorRuntime],
})
