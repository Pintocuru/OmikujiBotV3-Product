// products/src/ui/user/AmidakujiUi/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardAmidakujiUiComponents } from '@product/ui/user/AmidakujiUi/components/standard/register'

export const amidakujiUiUi = defineUi({
  kind: 'amidakujiUi',
  icon: 'Gift',
  loader: () => import('@product/ui/user/AmidakujiUi/AmidakujiUi.vue'),
  editor: () => import('@product/ui/user/AmidakujiUi/editor/AmidakujiUiEditor.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: (select) => registerStandardAmidakujiUiComponents(select),
})
