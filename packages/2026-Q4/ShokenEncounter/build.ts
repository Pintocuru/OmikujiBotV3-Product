// products/packages/2026-Q4/ShokenEncounter/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: '初見さんが あらわれた！',
  description: 'RPGウィンドウで初見さんをお迎えするジェネレーター。初見判定・初見詐欺・ギフト・コメント数表示に対応',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['初見さんが あらわれた！', 'ShokenEncounter', 'RPGウィンドウ', '初見判定', '初見詐欺', 'ギフト'],
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    jsonFileName: 'ShokenEncounter.json',
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
