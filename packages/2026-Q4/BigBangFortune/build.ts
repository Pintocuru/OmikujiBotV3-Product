// products/packages/2026-Q4/BigBangFortune/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: '超おみくじ BigBangFortune',
  description: '「桁違い」の数値で占う、クソデカおみくじジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['超おみくじ', 'BigBangFortune'],
  boothId: '7440428',
  licenseLabel: 'CC-BY 4.0',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    jsonFileName: 'BigBangFortune.json',
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
