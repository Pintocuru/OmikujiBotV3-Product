// products/src/ui/bot/ToastWidgets/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardToastComponents } from '@product/ui/bot/ToastWidgets/components/standard/register'

export const toastWidgetsUi = defineUi({
  kind: 'toastWidgets',
  icon: 'Bell',
  loader: () => import('@product/ui/bot/ToastWidgets/ToastWidgets.vue'),
  editor: {
    editor: () => import('@product/ui/bot/ToastWidgets/editor/ToastWidgetsEditor.vue'),
    preview: () => import('@product/ui/bot/ToastWidgets/editor/ToastWidgetsMessagePreview.vue'),
  },
  messageSpec: { bubble: 'comment', slots: {} },
  registerComponents: (select) => registerStandardToastComponents(select),
})
