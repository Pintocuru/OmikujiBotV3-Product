// products/packages/common/CookieCounterPetit/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

const PROJECT: PackageProject = {
  title: 'CookieCounter Petit',
  description: 'CookieCounter の mini コンポーネントを使用する、カウンター動作確認用のシンプルなパッケージ',
  tags: ['CookieCounter', 'カウンター', '動作確認'],
  licenseLabel: '利用規約に準拠',
  boothId: '',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
