// products/packages/2026-Q4/SantaHands/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'サンタの両手 SantaHands',
  description: 'いい子・悪い子をランダム抽選して、サンタの両手にリスト表示するクリスマス用テンプレート。プラグイン必須',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['クリスマス', 'サンタ'],
  boothId: '',
  licenseLabel: '利用規約に従う',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'SantaHands.json',
    extraFiles: [
      { from: 'products/packages/2026-Q4/SantaHands/images', to: 'images/SantaHands' },
      { from: 'products/packages/common/sounds/core_more', to: 'sounds/core_more' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
