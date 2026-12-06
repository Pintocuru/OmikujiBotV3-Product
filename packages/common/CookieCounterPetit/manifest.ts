// products/packages/common/CookieCounterPetit/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { cookieCounterPetitLayout } from '@product/layout/common/cookieCounterPetit.layout'

export const manifest = defineManifest({
  layouts: [cookieCounterPetitLayout],
  componentSets: {
    cookieCounter: ['mini'],
  },
})
