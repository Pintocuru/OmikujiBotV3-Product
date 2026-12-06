// products/packages/common/UserBoardRanking/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { userBoardLayout } from '@product/layout/common/userBoard.layout'

export const manifest = defineManifest({
  layouts: [userBoardLayout],
  componentSets: {
    userBoard: ['standard'],
  },
})
