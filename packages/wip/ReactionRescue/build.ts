// products/packages/wip/ReactionRescue/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'リアクションレスキュー',
  description: 'リアクションの棒人間を下で受けて上へ打ち返す、LiveConsole向けゲーム (仮組み)',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['リアクションレスキュー', 'ReactionRescue', 'リアクション'],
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
