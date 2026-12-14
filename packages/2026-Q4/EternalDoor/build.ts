// products/packages/2026-Q4/EternalDoor/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

// 非売品(自分の配信テスト専用)。説明文は未定のため空欄
const PROJECT: PackageProject = {
  title: '答えの見えるドアダッシュ EternalDoor',
  description: '',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['EternalDoor', '答えの見えるドアダッシュ'],
  boothId: '',
  licenseLabel: '利用規約に従う',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    jsonFileName: 'EternalDoor.json',
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
