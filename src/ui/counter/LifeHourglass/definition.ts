// products/src/ui/counter/LifeHourglass/definition.ts
import { defineUi } from '@product/register/defineUi'
import { registerStandardLifeHourglassComponents } from '@product/ui/counter/LifeHourglass/components/standard/register'

export const lifeHourglassUi = defineUi({
  kind: 'lifeHourglass',
  icon: 'Hourglass',
  loader: () => import('@product/ui/counter/LifeHourglass/LifeHourglass.vue'),
  editor: () => import('@product/ui/counter/LifeHourglass/editor/LifeHourglassEditor.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: registerStandardLifeHourglassComponents,
})
