// products/src/layout/common/cookieCounterPetit.layout.ts
import { defineLayout } from '@/register/define/defineLayout'
import { cookieCounterUi } from '@product/ui/counter/CookieCounter/definition'

export const cookieCounterPetitLayout = defineLayout({
  key: 'cookieCounterPetit',
  loader: () => import('@product/layout/common/CookieCounterPetit.vue'),
  uis: [cookieCounterUi],
})
