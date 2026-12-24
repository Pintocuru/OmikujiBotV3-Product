// products/assets/package/build.ts
// パッケージのビルド定義
import { definePackage } from '@tools/viteBuild'
import type { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: '{{PACKAGE_NAME}}',
  description: '',
  author: '',
  tags: [],
  boothId: '',
  licenseLabel: '',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
