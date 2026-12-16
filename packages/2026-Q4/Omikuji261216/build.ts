// products/packages/2026-Q4/Omikuji261216/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

// 個人向けにお渡しするパッケージ
const PROJECT: PackageProject = {
  title: 'Omikuji261216',
  description: '巫女さん手製の、真面目なおみくじジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['おみくじ', '巫女さんのおみくじ', 'Omikuji261216'],
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'Omikuji261216.json',
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
