// products/packages/2026-Q4/SantaHands/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'サンタの審判',
  description: 'いい子・悪い子を抽選して、サンタの両手にリスト表示する、クリスマス向けテンプレート',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['サンタの審判', 'クリスマス'],
  boothId: '9448568',
  licenseLabel: '利用規約に従う',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'SantaHands.json',
    extraFiles: [
      // サムネイル
      { from: 'products/packages/2026-Q4/SantaHands/thumb_BOOTH_SantaHands.gif', to: 'thumb.gif' },
      // キャラクター画像
      { from: 'products/packages/2026-Q4/SantaHands/images/hands', to: 'images/hands' },
      // 追加mp3
      { from: 'products/packages/common/sounds/core_more', to: 'sounds/core_more' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
