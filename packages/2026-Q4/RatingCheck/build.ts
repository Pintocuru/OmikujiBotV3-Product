// products/packages/2026-Q4/RatingCheck/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'リスナー格付け配信セット',
  description: 'リスナーを格付けする配信企画を、そのまま実行できるセット。問題表示・回答集計・ランク移動をコンソールで管理できます',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['格付けチェック', 'クイズ'],
  // BOOTHページ未作成のため空文字。作成後に設定する
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'RatingCheck.json',
    // サムネイル(thumb.gif)未作成。作成後に extraFiles へ追加する
    // コンソール付きのため、サムネイルにはコンソール(緑)のバッジが必要
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
