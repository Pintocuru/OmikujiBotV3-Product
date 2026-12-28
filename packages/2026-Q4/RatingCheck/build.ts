// products/packages/2026-Q4/RatingCheck/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'リスナー格付け配信セット',
  description:
    'リスナーを格付けする配信企画を、そのまま実行できるセット。問題表示・回答集計・ランク移動をコンソールで管理できます',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['格付けチェック', 'クイズ'],
  boothId: '9551156',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'RatingCheck.json',
    extraFiles: [
      // サムネイル
      { from: 'products/packages/2026-Q4/RatingCheck/thumb_RatingCheck.gif', to: 'thumb.gif' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
