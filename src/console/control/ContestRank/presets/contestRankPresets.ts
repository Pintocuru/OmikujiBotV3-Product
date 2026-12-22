// products/src/console/control/ContestRank/presets/contestRankPresets.ts
// プリセット: 商品(「格付けチェック」「ウルトラクイズ」など)ごとの、ランク一覧の初期状態
// - 購入者が最初に起動したときに、既定のプリセットが入っている
// - プリセットが決めるのは、判定ルールと、ランク一覧(名前・順序・回答可能)。ランク Key・回答 Key とユーザーのタグは変えない
// - ランクの並びは、左へ大きく動かすと「脱落」、右へ動かすと「勝ち進み」になる形にしている
//   (範囲外は端に留まるので、段数を大きくすれば、端のランクまで動く)
// - 中身は仮置き。商品に合わせて、このファイルのデータを直す
import type { ContestRankSettings, ContestRule, RankDefinition } from '../scripts/contestRank'

export type ContestRankPreset = {
  /** 画面で選ぶときの識別子 */
  id: string
  /** 画面に出す名前(商品名) */
  name: string
  rule: ContestRule
  ranks: readonly RankDefinition[]
}

export const CONTEST_RANK_PRESETS: readonly ContestRankPreset[] = [
  {
    id: 'kakuzukeCheck',
    name: '格付けチェック',
    rule: 'kakuzuke',
    ranks: [
      { name: '参加', answerable: false },
      { name: '映す価値なし', answerable: false },
      { name: 'そっくりさん', answerable: true },
      { name: '三流', answerable: true },
      { name: '二流', answerable: true },
      { name: '普通', answerable: true },
      { name: '一流', answerable: true },
    ],
  },
  {
    id: 'ultraQuiz',
    name: 'ウルトラクイズ',
    rule: 'survival',
    ranks: [
      { name: '敗退', answerable: false },
      { name: '参加', answerable: false },
      { name: '予選', answerable: true },
      { name: '準決勝', answerable: true },
      { name: '決勝', answerable: true },
      { name: '優勝', answerable: false },
    ],
  },
]

/** 最初に起動したとき(保存された設定がないとき)に入れるプリセット */
export const DEFAULT_PRESET_ID = 'kakuzukeCheck'

export const findPreset = (id: string): ContestRankPreset | undefined =>
  CONTEST_RANK_PRESETS.find((preset) => preset.id === id)

/** プリセットのランク一覧で、今のランク一覧を置き換える(Key は変えない) */
export const applyPreset = (settings: ContestRankSettings, preset: ContestRankPreset): ContestRankSettings => ({
  ...settings,
  rule: preset.rule,
  ranks: preset.ranks.map((rank) => ({ ...rank })),
})
