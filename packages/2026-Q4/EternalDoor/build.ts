// products/packages/2026-Q4/EternalDoor/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

// 非売品(自分の配信テスト専用)
const PROJECT: PackageProject = {
  title: 'エターナルドアダッシュ EternalDoor',
  description: 'ドアを突き破れ！',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['EternalDoor', 'エターナルドアダッシュ'],
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    jsonFileName: 'EternalDoor.json',
    extraFiles: [
      // サムネイル(仮)
      { from: 'packages/StrawberryChocolate/StrawberryChocolate.gif', to: 'thumb.gif' },
      // キャラクター
      { from: 'products/packages/2026-Q4/EternalDoor/images/cucumber/', to: 'images/cucumber/' },
      // 追加mp3(新記録の applause.mp3)
      { from: 'products/packages/common/sounds/core_more', to: 'sounds/core_more' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
