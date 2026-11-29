// products/packages/wip/WordAlchemy/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

const PROJECT: PackageProject = {
  title: 'WordAlchemy',
  description: '言葉の破片を鍋に入れて新しい言葉を錬金する、LiveConsole向けブラウザゲーム',
  tags: ['WordAlchemy', 'ワードアルケミー', '錬金'],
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
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
