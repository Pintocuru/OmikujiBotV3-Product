// products/src/console/control/ContestRank/scripts/commentFilterRules.ts
// 格付けチェックのコメント表示ルール (データ定義) の組み立て (純粋関数)
//
// プラグインは汎用ルールエンジンで、商品固有の条件・動作を持たない。
// この画面が開いている間だけ、ここで組み立てたルールを API で有効化する。
// 画面を閉じれば失効するので、格付け以外の配信では発動しない。
import type { CommentFilterRuleType } from '@/types/api'
import { contestRankPresets } from '../presets/contestRankPresets'
import type { ContestRankSettings } from './contestRank'

/** ルールの所有者キー (同じ所有者の登録は上書き、空で解除) */
export const CONTEST_RANK_FILTER_OWNER = 'contestRank'

/** 三流の表示名に使うタグキー */
export const ZAKOSHI_NAME_TAG_KEY = 'zakoshiName'

/**
 * 格付けルールのときだけ、コメント表示ルールを返す。
 * - 一流 → 表示名に「様」、普通 →「さん」、二流 →「ちゃん」を付ける
 * - 三流 → 表示名を zakoshiName タグの値に差し替える (無ければ元の名前)
 * - 映す価値なし → コメントを消す
 *
 * ランク名はプリセット定義から引く。タグ値はプリセットを適用した言語で保存されるため、
 * ja / en 両方の名前でルールを作る (表示言語と適用言語が違っても効く)。
 * ランク一覧にその名前が無い構成 (名前変更など) では、そのルールを作らない。
 */
export const buildContestRankCommentFilterRules = (
  settings: Pick<ContestRankSettings, 'rule' | 'rankKey' | 'ranks'>
): CommentFilterRuleType[] => {
  if (settings.rule !== 'kakuzuke') return []
  const rankNames = new Set(settings.ranks.map((rank) => rank.name))
  const rules: CommentFilterRuleType[] = []
  for (const locale of ['ja', 'en']) {
    const preset = contestRankPresets(locale).find((candidate) => candidate.rule === 'kakuzuke')
    if (!preset) continue
    // プリセットの並び: 参加・一流・普通・二流・三流・映す価値なし
    const suffixes = ['様', 'さん', 'ちゃん']
    suffixes.forEach((suffix, index) => {
      const rank = preset.ranks[index + 1]?.name
      if (rank && rankNames.has(rank)) {
        rules.push({
          when: { tagKey: settings.rankKey, equals: rank },
          action: { type: 'appendNameSuffix', suffix },
        })
      }
    })
    const third = preset.ranks[4]?.name
    const worthless = preset.ranks[5]?.name
    if (worthless && rankNames.has(worthless)) {
      rules.push({
        when: { tagKey: settings.rankKey, equals: worthless },
        action: { type: 'hide' },
      })
    }
    if (third && rankNames.has(third)) {
      rules.push({
        when: { tagKey: settings.rankKey, equals: third },
        action: { type: 'renameFromTag', tagKey: ZAKOSHI_NAME_TAG_KEY },
      })
    }
  }
  return rules
}
