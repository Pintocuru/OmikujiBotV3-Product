// products/src/ui/counter/LifeHourglass/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/define/defineUi'
import { registerStandardLifeHourglassComponents } from '@product/ui/counter/LifeHourglass/components/standard/register'

export const lifeHourglassRuntime = defineUiRuntime({
  kind: 'lifeHourglass',
  icon: 'Hourglass',
  loader: () => import('@product/ui/counter/LifeHourglass/LifeHourglass.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: (select) => registerStandardLifeHourglassComponents(select),
})

export const lifeHourglassUi = /* @__PURE__ */ withUiEditor(
  lifeHourglassRuntime,
  () => import('@product/ui/counter/LifeHourglass/editor/LifeHourglassEditor.vue')
)
