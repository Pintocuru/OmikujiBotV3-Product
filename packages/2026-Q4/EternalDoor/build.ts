// products/packages/2026-Q4/EternalDoor/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

// 非売品(自分の配信テスト専用)
const PROJECT: PackageProject = {
  title: 'エターナルドアダッシュ EternalDoor',
  description: 'ドアを突き破れ！',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['EternalDoor', '答えの見えるドアダッシュ'],
  boothId: '',
  licenseLabel: '利用規約に従う',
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
      { from: 'products/packages/2026-Q4/EternalDoor/images/chocolate/', to: 'images/chocolate/' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
