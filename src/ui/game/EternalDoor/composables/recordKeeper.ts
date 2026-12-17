// products/src/ui/game/EternalDoor/composables/recordKeeper.ts
// 最高記録と直近 10 ゲームの記録を GameLog から読み書きする。
// サーバーに繋がらなくても、ゲームは止めない。
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { GAME_KEY } from '../scripts/eternalDoorConstants'
import {
  bestScoreOf,
  buildRunLog,
  ETERNAL_DOOR_GAME_LOG_DISPLAY,
  recentRunsOf,
  type EternalDoorRunRecord,
} from '../scripts/eternalDoorRecord'

const HISTORY_LIMIT = 10
/** 過去の配信ファイルを同時に読む数(配信が増えても、1 件ずつ待たない) */
const LOAD_CONCURRENCY = 5

export const createRecordKeeper = (options: {
  /** false のとき(エディターのプレビュー)は、保存も読み込みもしない */
  enabled: boolean
  /** 画面が片付けられたあとは、読み込みを打ち切る */
  isDisposed: () => boolean
}) => {
  let best = 0
  let history: EternalDoorRunRecord[] = []
  let warnedConnection = false

  /** ゲームオーバー時の記録を追加し、自己ベスト更新かどうかを返す */
  const note = (cleared: number, createdAt = Date.now()) => {
    const isNewRecord = cleared > best
    best = Math.max(best, cleared)
    history = [{ cleared, createdAt }, ...history].slice(0, HISTORY_LIMIT)
    return isNewRecord
  }

  const save = async (cleared: number, createdAt: number) => {
    if (!options.enabled) return
    try {
      // 0 枚で終了したゲームも、1 ゲームとして記録する
      await gameStateApi.appendGameLog(
        GAME_KEY,
        buildRunLog(cleared, createdAt),
        undefined,
        ETERNAL_DOOR_GAME_LOG_DISPLAY
      )
    } catch (error) {
      if (error instanceof ConnectionError) {
        if (!warnedConnection) console.warn('[EternalDoor] サーバーに接続できないため、記録を保存できません')
        warnedConnection = true
        return
      }
      console.error('[EternalDoor] 記録の保存に失敗しました', error)
    }
  }

  /** 過去の配信すべてから最高記録と直近 10 ゲームを読み込む */
  const load = async () => {
    if (!options.enabled) return
    try {
      const streams = await gameStateApi.listGameStates()
      const loaded: EternalDoorRunRecord[] = []
      for (let i = 0; i < streams.length; i += LOAD_CONCURRENCY) {
        if (options.isDisposed()) return
        const files = await Promise.all(
          streams.slice(i, i + LOAD_CONCURRENCY).map(({ streamId: id }) => gameStateApi.loadGameState(id, GAME_KEY))
        )
        for (const file of files) {
          best = Math.max(best, bestScoreOf(file))
          loaded.push(...recentRunsOf(file))
        }
      }
      history = [...history, ...loaded].sort((a, b) => b.createdAt - a.createdAt).slice(0, HISTORY_LIMIT)
    } catch (error) {
      if (!(error instanceof ConnectionError)) console.error('[EternalDoor] 記録の読み込みに失敗しました', error)
    }
  }

  return {
    get best() {
      return best
    },
    get history() {
      return history
    },
    note,
    save,
    load,
  }
}
