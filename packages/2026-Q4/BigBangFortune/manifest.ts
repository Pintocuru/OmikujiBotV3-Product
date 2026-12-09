// products/packages/2026-Q4/BigBangFortune/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { defineKujibikiPanelLayout } from '@product/layout/common/kujibikiPanelVariant'
import { registerFortuneKujibikiComponents } from '@product/ui/bot/KujibikiPanel/components/fortune/register'

// fortune の表示セットだけを同梱する
export const manifest = defineManifest({
  layouts: [defineKujibikiPanelLayout(registerFortuneKujibikiComponents)],
  componentSets: { kujibikiPanel: ['fortune'] },
})
