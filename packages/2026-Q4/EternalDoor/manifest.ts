// products/packages/2026-Q4/EternalDoor/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { eternalDoorLayout } from '@product/layout/2026-Q4/eternalDoor.layout'

// セットを持つ UI も、ゲームスクリプトも使わない
export const manifest = defineManifest({
  layouts: [eternalDoorLayout],
  componentSets: {},
})
