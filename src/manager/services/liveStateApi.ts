// products/src/manager/services/liveStateApi.ts
import { registerActionErrorMessages } from '@/manager/services/apiServiceUtils'
import {
  LIVE_STATE_ACTION,
  type LiveStateActionName,
  LoadLiveStateResponseSchema,
  type LoadLiveStateResponseType,
  SaveLiveStateResponseSchema,
  type SaveLiveStateResponseType,
} from '@product/types/api'
import { BaseApiClient } from '@/manager/services/baseApiClient'

// アクション名から引くエラーメッセージ (追加し忘れは型で検出する)
const LIVE_STATE_ERROR_MESSAGES: Record<LiveStateActionName, string> = {
  'load-live-state': '共有ステートの取得に失敗しました',
  'save-live-state': '共有ステートの保存に失敗しました',
}
registerActionErrorMessages(LIVE_STATE_ERROR_MESSAGES)

/**
 * 共有ステートの API (汎用)
 * - 書く側 (LiveConsole): save。値はキーごとに最新で上書きされる
 * - 読む側 (OBS 側の UI): load を sinceRev 付きでポーリングする
 * 値の型と検証は、使う側が持つ (このクライアントは value を unknown のまま返す)
 */
class LiveStateApiService extends BaseApiClient {
  /** 値を預ける (同じキーは上書き) */
  async save(key: string, value: unknown): Promise<SaveLiveStateResponseType> {
    const response = await this.post(LIVE_STATE_ACTION.saveLiveState.action, { key, value })
    this.validateResponse(response, '共有ステートの保存に失敗しました')

    return SaveLiveStateResponseSchema.parse(response.data)
  }

  /**
   * 値を取得する
   * sinceRev が現在の rev と同じなら changed: false (value は付かない)。未保存のキーは rev: 0、value: null
   */
  async load(key: string, sinceRev?: number): Promise<LoadLiveStateResponseType> {
    const response = await this.get(LIVE_STATE_ACTION.loadLiveState.action, { key, sinceRev })
    this.validateResponse(response, '共有ステートの取得に失敗しました')

    return LoadLiveStateResponseSchema.parse(response.data)
  }
}

export const liveStateApi = new LiveStateApiService()
