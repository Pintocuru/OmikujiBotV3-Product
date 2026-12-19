// products/packages/common/CookieCounterPetit/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'CookieCounter Petit',
  description: 'CookieCounter の mini コンポーネントを使用する、カウンター動作確認用のシンプルなパッケージ',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['CookieCounter', 'カウンター', '動作確認'],
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    jsonFileName: 'CookieCounterPetit.json',
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
