// products/packages/2026-Q4/SesupinSpiki/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

// 個人用パッケージ(販売しない)。タイトル・説明・boothIdはTweetSpikiと同じ
const PROJECT: PackageProject = {
  title: '配信向けｽﾋﾟｷ',
  description: 'ｽﾋﾟｷ がﾁｮﾜﾖ- するジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['トリッカル', 'スピキ', '스피키'],
  boothId: '8281244',
  licenseLabel: '利用規約に従う',
}

// 画像・効果音はTweetSpikiから借りる
const extraFiles = [
  { from: 'products/packages/2026-Q4/TweetSpiki/thumb.gif', to: 'thumb.gif' },
  { from: 'products/packages/2026-Q4/TweetSpiki/images/spiki/', to: 'images/spiki/' },
  { from: 'products/packages/2026-Q4/TweetSpiki/images/spiki_r/', to: 'images/spiki_r/' },
  { from: 'products/packages/2026-Q4/TweetSpiki/sounds/spiki/', to: 'sounds/spiki/' },
]

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'SesupinSpiki.json',
    extraFiles,
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
