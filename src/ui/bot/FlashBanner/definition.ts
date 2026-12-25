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
  // 表示は slots のみ(message=表示文言、defaultMessage=コメントがないときの文言)。投稿は投稿stepが担う
  messageSpec: {
    slots: FlashBannerSlotKeys,
    usesCharacter: true,
    postSlots: ['message'],
  },
  registerComponents: (select) => registerStandardFlashBannerComponents(select),
})
