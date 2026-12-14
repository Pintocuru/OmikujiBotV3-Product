// products/packages/2026-Q4/ShokenEncounter/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { commentBubbleProductLayout } from '@product/layout/common/commentBubbleVariant'

// messageBoard セット(RPGウィンドウ等)だけを同梱する
export const manifest = defineManifest({
  layouts: [commentBubbleProductLayout],
  componentSets: { commentBubble: ['messageBoard'] },
})
