// products/src/ui/game/EternalDoor/composables/recordKeeper.ts
// 最高記録の保存と読み込み(GameLog)。サーバーに繋がらなくても、ゲームは止めない。
import { createStreamId } from '@/common/StreamId'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { GAME_KEY } from '../scripts/eternalDoorConstants'
import { bestScoreOf, buildRunLog } from '../scripts/eternalDoorRecord'

export const createRecordKeeper = (options: {
  /** false のとき(エディターのプレビュー)は、保存も読み込みもしない */
  enabled: boolean
  /** 画面が片付けられたあとは、読み込みを打ち切る */
  isDisposed: () => boolean
}) => {
  const streamId = createStreamId()
  let best = 0
  let warnedConnection = false

  /** この画面で出た記録も、最高記録に数える */
  const note = (cleared: number) => {
    best = Math.max(best, cleared)
  }

  const save = async (cleared: number) => {
    if (!options.enabled || cleared <= 0) return
    try {
      await gameStateApi.appendGameLog(streamId, GAME_KEY, buildRunLog(cleared))
    } catch (error) {
      if (error instanceof ConnectionError) {
        if (!warnedConnection) console.warn('[EternalDoor] サーバーに接続できないため、記録を保存できません')
        warnedConnection = true
        return
      }
      console.error('[EternalDoor] 記録の保存に失敗しました', error)
    }
  }

  /** 過去の配信すべての記録から、最大値を探す */
  const load = async () => {
    if (!options.enabled) return
    try {
      const streams = await gameStateApi.listGameStates()
      for (const { streamId: id } of streams) {
        if (options.isDisposed()) return
        note(bestScoreOf(await gameStateApi.loadGameState(id, GAME_KEY)))
      }
    } catch (error) {
      if (!(error instanceof ConnectionError)) console.error('[EternalDoor] 最高記録の読み込みに失敗しました', error)
    }
  }

  return { get best() { return best }, note, save, load }
}
