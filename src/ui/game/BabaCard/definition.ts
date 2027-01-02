// products/src/ui/game/BabaCard/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/define/defineUi'

export const babaCardRuntime = defineUiRuntime({
  kind: 'babaCard',
  icon: 'Gamepad2',
  loader: () => import('@product/ui/game/BabaCard/BabaCard.vue'),
  messageSpec: { slots: [] },
})

export const babaCardUi = /* @__PURE__ */ withUiEditor(
  babaCardRuntime,
  () => import('@product/ui/game/BabaCard/editor/BabaCardEditor.vue')
)
