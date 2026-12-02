// products/src/ui/game/LiverBingo/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/define/defineUi'

export const liverBingoRuntime = defineUiRuntime({
  kind: 'liverBingo',
  icon: 'LayoutGrid',
  loader: () => import('@product/ui/game/LiverBingo/LiverBingo.vue'),
  messageSpec: { bubble: false, slots: {} },
})

export const liverBingoUi = /* @__PURE__ */ withUiEditor(
  liverBingoRuntime,
  () => import('@product/ui/game/LiverBingo/editor/LiverBingoEditor.vue')
)
