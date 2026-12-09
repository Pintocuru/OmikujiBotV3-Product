// products/src/ui/game/GameRanking/scripts/buildRankingRows.ts
// ランキングの並び替え・件数制限・placeholder 生成・行データ化(本体 GameRankingList.vue と同じ仕様)
import { getAvatarUrl } from '@/common/DiceBear/getAvatarUrl'
import type { BotMessageRankingType } from '@/types/generator'
import type { GameRankingType } from '@/types/ui'

// 記録がないときの表示(ダミーは入れず、limit 行ぶん `---` を出す)
export const PLACEHOLDER_TEXT = '---'

// 1行ぶんの表示データ(記録あり・なしを同じ形にそろえる)
export type RankingRow = {
  key: string
  name: string
  symbol: string
  score: string | number
  iconUrl: string
  placeholder: boolean
}

const getLimit = (settings: GameRankingType) => settings.limit || 10

// 並び替え・件数制限をした表示用メッセージ(元の配列は変更しない)
const sortAndLimit = (messages: BotMessageRankingType[], settings: GameRankingType) => {
  const data = [...messages]

  switch (settings.sortOrder) {
    case 'high':
      data.sort((a, b) => b.slots.score - a.slots.score || b.user.timestamp - a.user.timestamp)
      break
    case 'low':
      data.sort((a, b) => a.slots.score - b.slots.score || b.user.timestamp - a.user.timestamp)
      break
    case 'new':
    default:
      data.sort((a, b) => b.user.timestamp - a.user.timestamp)
      break
  }

  return data.slice(0, getLimit(settings))
}

export const buildRankingRows = (messages: BotMessageRankingType[], settings: GameRankingType): RankingRow[] => {
  const sorted = sortAndLimit(messages, settings)

  if (sorted.length > 0) {
    return sorted.map((msg, index) => ({
      key: `${msg.id}-${index}`,
      name: msg.slots.listName || msg.user.userName || 'Anonymous',
      symbol: msg.slots.symbol,
      score: msg.slots.scoreText || msg.slots.score,
      iconUrl: msg.user?.profileImage || getAvatarUrl(msg.user?.userName ?? 'Anonymous'),
      placeholder: false,
    }))
  }

  return Array.from({ length: getLimit(settings) }, (_, index) => ({
    key: `placeholder-${index}`,
    name: PLACEHOLDER_TEXT,
    symbol: '',
    score: PLACEHOLDER_TEXT,
    iconUrl: '',
    placeholder: true,
  }))
}
