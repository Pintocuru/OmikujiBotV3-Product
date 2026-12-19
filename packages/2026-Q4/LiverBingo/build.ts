// products/packages/2026-Q4/LiverBingo/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'LiverBingo',
  description: 'ライブ配信向けビンゴジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['ビンゴ'],
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'LiverBingo.json',
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
