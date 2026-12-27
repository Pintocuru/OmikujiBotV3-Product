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
  /** 開始移行の移行元・移行先(ranks の位置)。格付け: 参加 → 一流、勝ち残り: 参加 → 予選 */
  start: { fromIndex: number; toIndex: number }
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
      start: { fromIndex: 0, toIndex: 1 },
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
      start: { fromIndex: 1, toIndex: 2 },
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

export type ContestStart = { from: string; to: string; steps: number }

/**
 * 開始移行(格付け: 参加 → 一流、勝ち残り: 参加 → 予選)。ランク名はプリセット定義から引く。
 * 今のルールに対応するプリセットの移行元・移行先に相当するランクがこの順で並んでいるときだけ返す。
 * プリセットを適用した言語と今の表示言語が違っても拾えるよう、両言語の名前で探す
 */
export const contestStart = (settings: ContestRankSettings): ContestStart | null => {
  if (!settings.rule) return null
  for (const locale of ['ja', 'en']) {
    const preset = contestRankPresets(locale).find((candidate) => candidate.rule === settings.rule)
    if (!preset) continue
    const from = preset.ranks[preset.start.fromIndex]
    const to = preset.ranks[preset.start.toIndex]
    const fromIndex = settings.ranks.findIndex((rank) => rank.name === from.name)
    const toIndex = settings.ranks.findIndex((rank) => rank.name === to.name)
    if (fromIndex >= 0 && toIndex > fromIndex) return { from: from.name, to: to.name, steps: toIndex - fromIndex }
  }
  return null
}

/** プリセットのランク一覧で、今のランク一覧を置き換える(Key は変えない) */
export const applyPreset = (settings: ContestRankSettings, preset: ContestRankPreset): ContestRankSettings => ({
  ...settings,
  rule: preset.rule,
  ranks: preset.ranks.map((rank) => ({ ...rank })),
})
