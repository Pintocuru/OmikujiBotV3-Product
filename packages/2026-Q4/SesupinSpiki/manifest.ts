// products/packages/2026-Q4/SesupinSpiki/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { sesupinSpikiLayout } from '@product/layout/2026-Q4/sesupinSpiki.layout'

export const manifest = defineManifest({
  layouts: [sesupinSpikiLayout],
  componentSets: {
    commentBubble: ['mini'],
    cookieCounter: ['standard', 'cookie', 'mini'],
  },
})
