// products/src/ui/game/LiverBingo/definition.ts
import { defineUi } from '@product/register/defineUi'

export const liverBingoUi = defineUi({
  kind: 'liverBingo',
  icon: 'LayoutGrid',
  loader: () => import('@product/ui/game/LiverBingo/LiverBingo.vue'),
  editor: () => import('@product/ui/game/LiverBingo/editor/LiverBingoEditor.vue'),
  messageSpec: { bubble: false, slots: {} },
})
