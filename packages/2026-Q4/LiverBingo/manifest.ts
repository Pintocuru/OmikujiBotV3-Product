// products/packages/2026-Q4/LiverBingo/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { liverBingoLayout } from '@product/layout/2026-Q4/liverBingo.layout'

export const manifest = defineManifest({
  layouts: [liverBingoLayout],
  componentSets: {},
})
