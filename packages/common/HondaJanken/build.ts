// products/packages/common/HondaJanken/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  docsCategory: '2026-Q4',
  title: 'じゃんけん HondaJanken',
  description: '「じゃんけん」ミニゲームが楽しめるジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['じゃんけん'],
  boothId: '7383088',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    jsonFileName: 'HondaJanken.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/HondaJanken/HondaJanken.gif', to: 'thumb.gif' },
      // キャラクター
      { from: 'packages/HondaJanken/images/honda/', to: 'images/honda/' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
