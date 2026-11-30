// products/packages/wip/OshikuraChain/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

const PROJECT: PackageProject = {
  title: 'おしくらチェイン',
  description: 'コメントのアイコンと文字を盤面の外へ押し出して残り時間を増やす、LiveConsole向け協力パズルゲーム',
  tags: ['おしくらチェイン', 'OshikuraChain', '協力パズル'],
  boothId: '',
  licenseLabel: '利用規約に従う',
}

// Console 専用パッケージ (Generator の main.ts と Editor は持たない)
// プリセットJSONも持たない (jsonFileName: null)
// ※ 現行ビルダーは main.ts が必須のため、まだ有効化できない。
//    本体 development/work/console-only-package.md の課題が直ってから、packages/index.ts で有効化する
const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withConsole: true,
    jsonFileName: null,
    extraFiles: [
      { from: 'products/packages/wip/OshikuraChain/images', to: 'images/OshikuraChain' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
