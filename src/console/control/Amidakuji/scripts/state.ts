// products/src/console/control/Amidakuji/scripts/state.ts
// 共有ステートへ預ける値 (AmidakujiStateType) の組み立て
import { AMIDAKUJI_STATE_VERSION, type AmidakujiStateType } from '@product/types/ui'
import type { DrawWinner } from './draw'

export type StatePlayer = {
  id: string
  name: string
  avatarUrl?: string
}

export type BuildStateInput = {
  sessionId: string
  componentId: string
  players: readonly StatePlayer[]
  /** 抽選を確定したあとだけ */
  result?: { drawId: string; winners: readonly DrawWinner<StatePlayer>[] }
}

/** 共有ステートの上限(64KB)に収めるため、長すぎる項目は切り詰める。画像データ(data:)は送らない */
const ICON_URL_MAX = 200
const toIconUrl = (url: string | undefined): string | undefined =>
  url && url.length <= ICON_URL_MAX && !url.startsWith('data:') ? url : undefined

const toParticipant = (player: StatePlayer) => ({
  userId: player.id.slice(0, 100),
  name: player.name.slice(0, 40),
  iconUrl: toIconUrl(player.avatarUrl),
})

export const buildAmidakujiState = (input: BuildStateInput): AmidakujiStateType => {
  const { sessionId, componentId, players, result } = input
  return {
    v: AMIDAKUJI_STATE_VERSION,
    sessionId,
    status: result ? 'drawn' : 'recruiting',
    componentId,
    participantCount: players.length,
    // 抽選後は、人数を抑えるため送らない (UI は当選者だけを使う)
    participants: result ? [] : players.map(toParticipant),
    result: result
      ? {
          drawId: result.drawId,
          winners: result.winners.map(({ player, prize }) => ({
            ...toParticipant(player),
            prize: prize.slice(0, 40),
          })),
        }
      : undefined,
  }
}
