// products/src/layout/2026-Q4/liverBingo.layout.ts
import { defineLayout } from '@/register/define/defineLayout'
import { liverBingoRuntime } from '@product/ui/game/LiverBingo/definition'

export const liverBingoLayout = defineLayout({
  key: 'liverBingo',
  loader: () => import('@product/layout/2026-Q4/LiverBingo.vue'),
  uis: [liverBingoRuntime],
})
