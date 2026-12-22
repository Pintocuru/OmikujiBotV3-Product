// products/src/console/control/ContestRank/presets/contestRankPresets.ts
// プリセット: 商品(「格付けチェック」「ウルトラクイズ」など)ごとの、ランク一覧の初期状態
// - 購入者が最初に起動したときに、既定のプリセットが入っている
// - プリセットが決めるのは、判定ルールと、ランク一覧(名前・順序・回答可能)。ランク Key・回答 Key とユーザーのタグは変えない
// - ランクの並びは、左へ大きく動かすと「脱落」、右へ動かすと「勝ち進み」になる形にしている
//   (範囲外は端に留まるので、段数を大きくすれば、端のランクまで動く)
// - 中身は仮置き。構成はこのファイル、名前は src/i18n/console/{ja,en}/contestRank.ts を直す
import { contestRank as ja } from '@product/i18n/console/ja/contestRank'
import { contestRank as en } from '@product/i18n/console/en/contestRank'
import type { ContestRankSettings, ContestRule, RankDefinition } from '../scripts/contestRank'

export type ContestRankPreset = {
  /** 画面で選ぶときの識別子 */
  id: string
  /** 画面に出す名前(商品名) */
  name: string
  rule: ContestRule
  ranks: readonly RankDefinition[]
}

type Text = typeof ja.presets

/** 指定した言語のプリセット一覧。ランク名はユーザーのタグの値になるため、適用した時点の言語で保存される */
export const contestRankPresets = (locale = 'ja'): readonly ContestRankPreset[] => {
  const text: Text | typeof en.presets = locale.startsWith('ja') ? ja.presets : en.presets
  const { kakuzukeCheck, ultraQuiz } = text
  return [
    {
      id: 'kakuzukeCheck',
      name: kakuzukeCheck.name,
      rule: 'kakuzuke',
      ranks: [
        { name: kakuzukeCheck.ranks.entry, answerable: false },
        { name: kakuzukeCheck.ranks.first, answerable: true },
        { name: kakuzukeCheck.ranks.normal, answerable: true },
        { name: kakuzukeCheck.ranks.second, answerable: true },
        { name: kakuzukeCheck.ranks.third, answerable: true },
        { name: kakuzukeCheck.ranks.worthless, answerable: false },
      ],
    },
    {
      id: 'ultraQuiz',
      name: ultraQuiz.name,
      rule: 'survival',
      ranks: [
        { name: ultraQuiz.ranks.out, answerable: false },
        { name: ultraQuiz.ranks.entry, answerable: false },
        { name: ultraQuiz.ranks.qualifier, answerable: true },
        { name: ultraQuiz.ranks.semifinal, answerable: true },
        { name: ultraQuiz.ranks.final, answerable: true },
        { name: ultraQuiz.ranks.champion, answerable: false },
      ],
    },
  ]
}

/** 最初に起動したとき(保存された設定がないとき)に入れるプリセット */
export const DEFAULT_PRESET_ID = 'kakuzukeCheck'

export const findPreset = (id: string, locale = 'ja'): ContestRankPreset | undefined =>
  contestRankPresets(locale).find((preset) => preset.id === id)

/** プリセットのランク一覧で、今のランク一覧を置き換える(Key は変えない) */
export const applyPreset = (settings: ContestRankSettings, preset: ContestRankPreset): ContestRankSettings => ({
  ...settings,
  rule: preset.rule,
  ranks: preset.ranks.map((rank) => ({ ...rank })),
})
