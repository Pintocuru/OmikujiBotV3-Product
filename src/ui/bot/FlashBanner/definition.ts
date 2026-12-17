// products/src/ui/bot/FlashBanner/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { FlashBannerSlotKeys } from '@product/types/generator/scripts/BotMessageSlotMap'
import { registerStandardFlashBannerComponents } from '@product/ui/bot/FlashBanner/components/standard/register'

export const flashBannerUi = defineUi({
  kind: 'flashBanner',
  icon: 'Megaphone',
  loader: () => import('@product/ui/bot/FlashBanner/FlashBanner.vue'),
  editor: {
    editor: () => import('@product/ui/bot/FlashBanner/editor/FlashBannerEditor.vue'),
    preview: () => import('@product/ui/bot/FlashBanner/editor/FlashBannerMessagePreview.vue'),
  },
  messageSpec: { bubble: 'comment', slots: FlashBannerSlotKeys },
  registerComponents: (select) => registerStandardFlashBannerComponents(select),
})
