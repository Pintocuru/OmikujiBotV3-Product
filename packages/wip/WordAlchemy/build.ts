// products/packages/wip/WordAlchemy/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'WordAlchemy',
  description: '言葉の破片を鍋に入れて新しい言葉を錬金する、LiveConsole向けブラウザゲーム',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['WordAlchemy', 'ワードアルケミー', '錬金'],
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
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
