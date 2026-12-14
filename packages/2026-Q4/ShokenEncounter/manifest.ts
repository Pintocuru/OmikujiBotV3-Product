// products/packages/2026-Q4/ShokenEncounter/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { commentBubbleProductLayout } from '@product/layout/common/commentBubbleVariant'
import { userTagRegisterGame } from '@/games/scripts/tool/UserTagRegister/definition'

// messageBoard セット(RPGウィンドウ等)と、プリセットのジョブ登録で使う UserTagRegister を同梱する
export const manifest = defineManifest({
  layouts: [commentBubbleProductLayout],
  games: [userTagRegisterGame],
  componentSets: { commentBubble: ['messageBoard'] },
})
