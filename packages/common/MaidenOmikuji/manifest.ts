// products/packages/2026-Q4/MaidenOmikuji/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { defineKujibikiPanelLayout } from '@product/layout/common/kujibikiPanelVariant'
import { registerStandardKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/standard/register'

// 標準の表示セットだけを同梱する
export const manifest = defineManifest({
  layouts: [defineKujibikiPanelLayout(registerStandardKujibikiComponents)],
  componentSets: { kujibikiPanel: ['standard'] },
})
