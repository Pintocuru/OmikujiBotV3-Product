// products/src/ui/game/EternalDoor/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/define/defineUi'

export const eternalDoorRuntime = defineUiRuntime({
  kind: 'eternalDoor',
  icon: 'Gamepad2',
  loader: () => import('@product/ui/game/EternalDoor/EternalDoor.vue'),
  messageSpec: { bubble: false, slots: [] },
})

export const eternalDoorUi = /* @__PURE__ */ withUiEditor(
  eternalDoorRuntime,
  () => import('@product/ui/game/EternalDoor/editor/EternalDoorEditor.vue')
)
