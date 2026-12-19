// products/packages/common/GreedyChocolate/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'ストロベリーショコラ',
  description: '世話好きなお姉さん「ストロベリーショコラ」の欲張りセット!',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: [
    'ショコラ',
    '初見判定',
    '初見詐欺',
    'ギフト',
    'コメント数表示',
    'コメントチェック',
    '閲覧数チェック',
    'じゃんけん',
    '告知',
  ],
  boothId: '7733810',
  licenseLabel: 'CC-BY 4.0',
}

// バリエーション定義 C:\_root\_nodejs\OmikujiBotV3\products\packages\common\MaidenOmikuji
const extraFiles = [
  // ショコラ
  { from: 'packages/StrawberryChocolate/images/chocolate/', to: 'images/chocolate/' },
  // じゃんけん
  { from: 'packages/HondaJanken/images/honda/', to: 'images/honda/' },
  // 巫女さん
  { from: 'products/packages/common/MaidenOmikuji/images/omikuji/', to: 'images/omikuji/' },
  { from: 'products/packages/common/MaidenOmikuji/sounds/MaidenOmikuji/', to: 'sounds/MaidenOmikuji/' },
]

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    extraFiles,
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
