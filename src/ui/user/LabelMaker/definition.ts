// products/src/ui/user/LabelMaker/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardLabelMakerComponents } from '@product/ui/user/LabelMaker/components/standard/register'

export const labelMakerUi = defineUi({
  kind: 'labelMaker',
  icon: 'Tags',
  loader: () => import('@product/ui/user/LabelMaker/LabelMaker.vue'),
  editor: () => import('@product/ui/user/LabelMaker/editor/LabelMakerEditor.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: (select) => registerStandardLabelMakerComponents(select),
})
