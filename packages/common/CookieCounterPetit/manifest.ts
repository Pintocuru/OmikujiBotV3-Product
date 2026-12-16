// products/packages/common/CookieCounterPetit/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { cookieCounterProductLayout } from '@product/layout/common/cookieCounterVariant'

export const manifest = defineManifest({
  layouts: [cookieCounterProductLayout],
  componentSets: {
    cookieCounter: ['mini'],
  },
})
