// products/packages/2026-Q4/OshikuraChain/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'おしくらチェイン',
  description: 'コメントのアイコンと文字を盤面の外へ押し出して残り時間を増やす、LiveConsole向け協力パズルゲーム',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['おしくらチェイン', 'OshikuraChain', '協力パズル'],
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

// Console 専用パッケージ (Generator の main.ts と Editor は持たない)
// index.html は console.html への入口になる (withGenerator: false)
// プリセットJSONも持たない (jsonFileName: null)
const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withGenerator: false,
    withConsole: true,
    jsonFileName: null,
    extraFiles: [
      { from: 'products/packages/2026-Q4/OshikuraChain/images', to: 'images/OshikuraChain' },
      // 追加mp3(大連鎖・タイムアタッククリアの applause.mp3)
      { from: 'products/packages/common/sounds/core_more', to: 'sounds/core_more' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
